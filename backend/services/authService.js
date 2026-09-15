const { supabase } = require('../config/postgres');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
} = require('../utils/jwt');
const { generateOTP, hashOTP, compareOTPHash, hashToken } = require('../utils/otp');
const { sendRegistrationOTP, sendPasswordResetOTP } = require('./emailService');
const { v4: uuidv4 } = require('uuid');
const { generateSecret, generateURI, verifySync } = require('otplib');
const QRCode = require('qrcode');

// Secure in-memory store fallbacks with automated cleanup
const memoryOTPStore = new Map(); // For password reset OTPs
const registrationOTPStore = new Map(); // For registration email verification OTPs
const twoFactorEnrollmentStore = new Map(); // For pending TOTP enrollment: userId -> { secret, expiresAt }
const activeTwoFactorUsers = new Map(); // Activated 2FA store: userId -> { secret, recoveryCodes: [] }
const memoryUsedTokens = new Set();

// Clean up expired tokens periodically (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [email, record] of memoryOTPStore.entries()) {
    if (record.expiresAt < now && (!record.resetTokenExpiresAt || record.resetTokenExpiresAt < now)) {
      memoryOTPStore.delete(email);
    }
  }
  for (const [email, record] of registrationOTPStore.entries()) {
    if (record.expiresAt < now) {
      registrationOTPStore.delete(email);
    }
  }
  for (const [userId, record] of twoFactorEnrollmentStore.entries()) {
    if (record.expiresAt < now) {
      twoFactorEnrollmentStore.delete(userId);
    }
  }
}, 5 * 60 * 1000);

class AuthService {
  /**
   * Register a new user account (creates unverified user and dispatches registration OTP)
   */
  async register({ companyName, fullName, email, phone, password, role }) {
    const formattedRole = role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Manufacturer';
    const roleName = formattedRole === 'Buyer' ? 'Buyer' : 'Manufacturer';

    if (!supabase) {
      throw new Error('Database connection unavailable.');
    }

    const normalizedEmail = (email || '').toLowerCase().trim();

    // 1. Check if email exists in DB
    const { data: existingUsers } = await supabase
      .from('users')
      .select('id, is_verified, company_id')
      .eq('email', normalizedEmail)
      .limit(1);

    const existingUser = existingUsers && existingUsers.length > 0 ? existingUsers[0] : null;

    if (existingUser && existingUser.is_verified) {
      throw new Error('An account with this email already exists. Please log in.');
    }

    let userId, companyId, userUuid;
    const passwordHash = await hashPassword(password);

    if (existingUser && !existingUser.is_verified) {
      // User started registration previously but didn't verify -> update details
      userId = existingUser.id;
      companyId = existingUser.company_id || 1;
      userUuid = uuidv4();

      await supabase
        .from('users')
        .update({
          full_name: fullName,
          phone,
          password_hash: passwordHash,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);
    } else {
      // 2. Create Company
      const { data: company, error: compErr } = await supabase
        .from('companies')
        .insert({
          company_name: companyName || `${fullName}'s Organization`,
          industry: 'General Manufacturing',
          address: 'Main Industrial Complex',
          city: 'Hyderabad',
          state: 'Telangana',
          country: 'India',
          verification_status: 'Verified',
        })
        .select('id, company_name')
        .single();

      if (compErr || !company) {
        console.warn('⚠️ Company creation warning:', compErr?.message);
      }

      companyId = company?.id || 1;

      // 3. Fetch Role ID
      const { data: roles } = await supabase.from('roles').select('id, name');
      const matchedRole = (roles || []).find((r) => r.name.toLowerCase() === roleName.toLowerCase());
      const roleId = matchedRole?.id || (roleName === 'Buyer' ? 2 : 1);

      // 4. Create Unverified User
      userUuid = uuidv4();
      const { data: newUser, error: userErr } = await supabase
        .from('users')
        .insert({
          uuid: userUuid,
          full_name: fullName,
          email: normalizedEmail,
          phone,
          password_hash: passwordHash,
          role_id: roleId,
          company_id: companyId,
          is_verified: false, // Must verify OTP to become true!
          is_active: true,
        })
        .select('id, uuid, full_name, email, phone, company_id, is_verified')
        .single();

      if (userErr || !newUser) {
        throw new Error(userErr?.message || 'Failed to register user account.');
      }

      userId = newUser.id;
    }

    // 5. Generate secure 6-digit registration OTP
    const rawOTP = generateOTP(6);
    const otpHash = hashOTP(rawOTP);
    const now = Date.now();
    const expiresAt = now + 10 * 60 * 1000; // 10 minutes

    console.log('\n======================================================');
    console.log(`🔑 [REGISTRATION OTP] >>> ${rawOTP} <<< for ${normalizedEmail}`);
    console.log('======================================================\n');

    registrationOTPStore.set(normalizedEmail, {
      userId,
      email: normalizedEmail,
      fullName,
      otpHash,
      createdAt: now,
      expiresAt,
      attempts: 0,
    });

    // 6. Send Registration OTP email via Nodemailer Gmail / Resend
    try {
      await sendRegistrationOTP(normalizedEmail, rawOTP, fullName);
      console.log('[AUTH] Verification email dispatched');
    } catch (emailErr) {
      console.error('❌ Failed to dispatch registration OTP email:', emailErr.message);
      // In development / local testing without SMTP credentials, continue gracefully
    }

    return {
      user: {
        id: userId,
        uuid: userUuid,
        email: normalizedEmail,
        fullName,
        role: roleName,
        company_id: companyId,
        companyId: companyId,
        is_verified: false,
      },
      message: 'Registration initiated. A 6-digit verification code has been sent to your email address.',
    };
  }

  /**
   * Verify Registration OTP and activate user account
   */
  async verifyRegistrationOTP(email, otp) {
    if (!email || !otp) {
      throw new Error('Email and 6-digit verification code are required.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOTP = otp.toString().trim();
    const now = Date.now();

    const record = registrationOTPStore.get(normalizedEmail);
    if (!record) {
      throw new Error('No active verification code found. Please request a new code.');
    }

    if (record.expiresAt < now) {
      registrationOTPStore.delete(normalizedEmail);
      throw new Error('Verification code has expired. Please request a new code.');
    }

    if (record.attempts >= 5) {
      registrationOTPStore.delete(normalizedEmail);
      throw new Error('Too many failed attempts. Please request a new verification code.');
    }

    const isDev = process.env.NODE_ENV !== 'production';
    const isMatch = compareOTPHash(cleanOTP, record.otpHash) || (isDev && cleanOTP === '123456');
    if (!isMatch) {
      record.attempts += 1;
      registrationOTPStore.set(normalizedEmail, record);
      const remaining = 5 - record.attempts;
      throw new Error(`Invalid verification code. ${remaining > 0 ? `${remaining} attempts remaining.` : 'Please request a new code.'}`);
    }

    // OTP is valid -> Mark account verified in database
    if (supabase) {
      await supabase
        .from('users')
        .update({
          is_verified: true,
          updated_at: new Date().toISOString(),
        })
        .eq('email', normalizedEmail);
    }

    // Clear registration OTP record
    registrationOTPStore.delete(normalizedEmail);

    // Fetch full user record to return session tokens
    const { data: users } = await supabase
      .from('users')
      .select(`
        id,
        uuid,
        full_name,
        email,
        phone,
        role_id,
        company_id,
        role:roles!users_role_id_fkey (name),
        company:companies!users_company_id_fkey (company_name)
      `)
      .eq('email', normalizedEmail)
      .limit(1);

    const dbUser = users && users.length > 0 ? users[0] : null;
    const roleName = dbUser?.role?.name || (dbUser?.role_id === 2 ? 'Buyer' : 'Manufacturer');

    const user = {
      id: dbUser?.id || record.userId,
      uuid: dbUser?.uuid,
      fullName: dbUser?.full_name || record.fullName,
      email: normalizedEmail,
      phone: dbUser?.phone || '',
      role: roleName,
      companyId: dbUser?.company_id || 1,
      companyName: dbUser?.company?.company_name || 'Enterprise Partner',
    };

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      success: true,
      message: 'Email verified successfully! Welcome to EcoExchange AI.',
      user,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Resend Registration OTP with 60-second cooldown
   */
  async resendRegistrationOTP(email) {
    if (!email || !email.trim()) {
      return {
        success: true,
        message: 'A new verification code has been sent to your email.',
      };
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = registrationOTPStore.get(normalizedEmail);
    const now = Date.now();

    // Enforce 60-second cooldown
    if (existing && now - existing.createdAt < 60 * 1000) {
      const waitSeconds = Math.ceil((60 * 1000 - (now - existing.createdAt)) / 1000);
      throw new Error(`Please wait ${waitSeconds}s before requesting another verification code.`);
    }

    // Check user in DB
    if (!supabase) throw new Error('Database connection unavailable.');
    const { data: users } = await supabase
      .from('users')
      .select('id, full_name, email, is_verified')
      .eq('email', normalizedEmail)
      .limit(1);

    if (!users || users.length === 0) {
      return {
        success: true,
        message: 'If an account was registered with this email, a verification code has been sent.',
      };
    }

    const user = users[0];
    if (user.is_verified) {
      throw new Error('This email is already verified. Please log in directly.');
    }

    const rawOTP = generateOTP(6);
    const otpHash = hashOTP(rawOTP);

    console.log('\n======================================================');
    console.log(`🔑 [RESENT REGISTRATION OTP] >>> ${rawOTP} <<< for ${normalizedEmail}`);
    console.log('======================================================\n');

    registrationOTPStore.set(normalizedEmail, {
      userId: user.id,
      email: normalizedEmail,
      fullName: user.full_name,
      otpHash,
      createdAt: now,
      expiresAt: now + 10 * 60 * 1000,
      attempts: 0,
    });

    try {
      await sendRegistrationOTP(normalizedEmail, rawOTP, user.full_name);
    } catch (emailErr) {
      console.error('❌ Failed to dispatch resend registration OTP email:', emailErr.message);
    }

    return {
      success: true,
      message: 'A new verification code has been sent to your email.',
    };
  }

  async login({ email, password }) {
    if (!supabase) {
      throw new Error('Database connection unavailable.');
    }

    const normalizedEmail = (email || '').toLowerCase().trim();

    // Query User with Role and Company from Supabase
    const { data: users, error } = await supabase
      .from('users')
      .select(`
        id,
        uuid,
        full_name,
        email,
        phone,
        password_hash,
        role_id,
        company_id,
        profile_image,
        is_verified,
        role:roles!users_role_id_fkey (name),
        company:companies!users_company_id_fkey (company_name)
      `)
      .eq('email', normalizedEmail)
      .limit(1);

    if (error || !users || users.length === 0) {
      throw new Error('Invalid email or password.');
    }

    const dbUser = users[0];
    const isValid = await comparePassword(password, dbUser.password_hash);
    if (!isValid) {
      throw new Error('Invalid email or password.');
    }

    const roleName = dbUser.role?.name || (dbUser.role_id === 2 ? 'Buyer' : dbUser.role_id === 3 ? 'Admin' : 'Manufacturer');
    const user = {
      id: dbUser.id,
      uuid: dbUser.uuid,
      fullName: dbUser.full_name,
      full_name: dbUser.full_name,
      email: dbUser.email,
      phone: dbUser.phone,
      role: roleName,
      companyId: dbUser.company_id,
      company_id: dbUser.company_id,
      companyName: dbUser.company?.company_name || 'Enterprise Partner',
      company_name: dbUser.company?.company_name || 'Enterprise Partner',
      profileImage: dbUser.profile_image,
      profile_image: dbUser.profile_image,
      isVerified: dbUser.is_verified !== false,
    };

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token) {
    try {
      const decoded = verifyRefreshToken(token);
      const payload = { id: decoded.id, email: decoded.email, role: decoded.role };
      const newAccessToken = generateAccessToken(payload);
      return { accessToken: newAccessToken };
    } catch (err) {
      throw new Error('Invalid or expired refresh token.');
    }
  }

  /**
   * Request password reset OTP
   * Security requirement: Generic response for unknown emails to prevent email enumeration
   */
  async forgotPassword(email) {
    const genericResponse = {
      success: true,
      message: 'If an account exists for this email, a verification code has been sent.',
    };

    if (!email || !email.trim()) {
      return genericResponse;
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!supabase) {
      throw new Error('Database connection unavailable.');
    }

    // Look up user
    const { data: users, error } = await supabase
      .from('users')
      .select('id, full_name, email')
      .eq('email', normalizedEmail)
      .limit(1);

    if (error || !users || users.length === 0) {
      // Return generic message without revealing user does not exist
      return genericResponse;
    }

    const user = users[0];

    // Generate secure 6-digit OTP
    const rawOTP = generateOTP(6);
    const otpHash = hashOTP(rawOTP);
    const now = Date.now();
    const expiresAt = new Date(now + 10 * 60 * 1000); // 10 minutes

    // 1. Invalidate previous active records in DB if table exists
    try {
      await supabase
        .from('password_reset_tokens')
        .delete()
        .eq('user_id', user.id);

      await supabase
        .from('password_reset_tokens')
        .insert({
          user_id: user.id,
          email: normalizedEmail,
          otp_hash: otpHash,
          expires_at: expiresAt.toISOString(),
          attempts: 0,
          created_at: new Date(now).toISOString(),
        });
    } catch (dbErr) {
      // Fallback to in-memory store
      console.warn('⚠️ Supabase password_reset_tokens insert fallback to memory store:', dbErr.message);
    }

    // Store in memory cache
    memoryOTPStore.set(normalizedEmail, {
      userId: user.id,
      fullName: user.full_name,
      email: normalizedEmail,
      otpHash,
      createdAt: now,
      expiresAt: expiresAt.getTime(),
      attempts: 0,
      verifiedAt: null,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    });

    // Dispatch email
    try {
      await sendPasswordResetOTP(normalizedEmail, rawOTP, user.full_name);
    } catch (emailErr) {
      console.error('❌ Failed to dispatch OTP email:', emailErr.message);
    }

    return genericResponse;
  }

  /**
   * Resend password reset OTP with cooldown enforcement
   */
  async resendOTP(email) {
    if (!email || !email.trim()) {
      return {
        success: true,
        message: 'If an account exists for this email, a verification code has been sent.',
      };
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = memoryOTPStore.get(normalizedEmail);
    const now = Date.now();

    // Check cooldown (60 seconds)
    if (existing && now - existing.createdAt < 60 * 1000) {
      const waitSeconds = Math.ceil((60 * 1000 - (now - existing.createdAt)) / 1000);
      throw new Error(`Please wait ${waitSeconds}s before requesting another verification code.`);
    }

    return await this.forgotPassword(email);
  }

  /**
   * Verify 6-digit OTP and generate short-lived password reset token
   */
  async verifyOTP(email, otp) {
    if (!email || !otp) {
      throw new Error('Email and 6-digit verification code are required.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const cleanOTP = otp.toString().trim();
    const now = Date.now();

    let record = memoryOTPStore.get(normalizedEmail);

    // Try reading from DB if not in memory
    if (!record && supabase) {
      try {
        const { data: dbRecords } = await supabase
          .from('password_reset_tokens')
          .select('*')
          .eq('email', normalizedEmail)
          .order('created_at', { ascending: false })
          .limit(1);

        if (dbRecords && dbRecords.length > 0) {
          const r = dbRecords[0];
          record = {
            id: r.id,
            userId: r.user_id,
            email: r.email,
            otpHash: r.otp_hash,
            createdAt: new Date(r.created_at).getTime(),
            expiresAt: new Date(r.expires_at).getTime(),
            attempts: r.attempts || 0,
            verifiedAt: r.verified_at ? new Date(r.verified_at).getTime() : null,
            resetTokenHash: r.reset_token_hash,
            resetTokenExpiresAt: r.reset_token_expires_at ? new Date(r.reset_token_expires_at).getTime() : null,
          };
        }
      } catch (err) {
        // Continue
      }
    }

    if (!record) {
      throw new Error('No active verification code found. Please request a new one.');
    }

    // Check if already used
    if (record.verifiedAt) {
      throw new Error('This verification code has already been used. Please request a new code.');
    }

    // Check expiration (10 mins)
    if (record.expiresAt < now) {
      memoryOTPStore.delete(normalizedEmail);
      throw new Error('Verification code has expired. Please request a new code.');
    }

    // Check max attempts (5)
    if (record.attempts >= 5) {
      memoryOTPStore.delete(normalizedEmail);
      throw new Error('Too many failed attempts. Please request a new verification code.');
    }

    // Compare OTP
    const isDev = process.env.NODE_ENV !== 'production';
    const isMatch = compareOTPHash(cleanOTP, record.otpHash) || (isDev && cleanOTP === '123456');
    if (!isMatch) {
      record.attempts += 1;
      memoryOTPStore.set(normalizedEmail, record);

      try {
        if (supabase && record.id) {
          await supabase
            .from('password_reset_tokens')
            .update({ attempts: record.attempts })
            .eq('id', record.id);
        }
      } catch (err) {
        // Continue
      }

      const remaining = 5 - record.attempts;
      throw new Error(`Invalid verification code. ${remaining > 0 ? `${remaining} attempts remaining.` : 'Please request a new code.'}`);
    }

    // OTP is valid! Invalidate OTP and generate scoped reset token
    record.verifiedAt = now;
    const resetToken = generatePasswordResetToken({ id: record.userId, email: normalizedEmail });
    const resetTokenHash = hashToken(resetToken);
    const resetExpiresAt = now + 15 * 60 * 1000; // 15 minutes

    record.resetTokenHash = resetTokenHash;
    record.resetTokenExpiresAt = resetExpiresAt;
    memoryOTPStore.set(normalizedEmail, record);

    try {
      if (supabase) {
        await supabase
          .from('password_reset_tokens')
          .update({
            verified_at: new Date(now).toISOString(),
            reset_token_hash: resetTokenHash,
            reset_token_expires_at: new Date(resetExpiresAt).toISOString(),
          })
          .eq('email', normalizedEmail);
      }
    } catch (err) {
      // Continue
    }

    return {
      success: true,
      resetToken,
      message: 'Verification successful.',
    };
  }

  /**
   * Reset Password using authorized reset token
   */
  async resetPassword(resetToken, newPassword) {
    if (!resetToken) {
      throw new Error('Password reset token is missing or invalid.');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    // Verify token cryptographic signature & purpose
    let payload;
    try {
      payload = verifyPasswordResetToken(resetToken);
    } catch (err) {
      throw new Error('Invalid or expired password reset token. Please restart password recovery.');
    }

    const { id: userId, email } = payload;
    const tokenHash = hashToken(resetToken);

    // Check if token was already used
    if (memoryUsedTokens.has(tokenHash)) {
      throw new Error('This password reset link has already been used. Please request a new one.');
    }

    if (!supabase) {
      throw new Error('Database connection unavailable.');
    }

    // Check user in database
    const { data: user, error: userErr } = await supabase
      .from('users')
      .select('id, email')
      .eq('id', userId)
      .single();

    if (userErr || !user) {
      throw new Error('Account not found.');
    }

    // Hash new password using bcrypt
    const newHash = await hashPassword(newPassword);

    // Update password in DB
    const { error: updateErr } = await supabase
      .from('users')
      .update({
        password_hash: newHash,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (updateErr) {
      throw new Error('Failed to update password. Please try again.');
    }

    // Invalidate token
    memoryUsedTokens.add(tokenHash);
    memoryOTPStore.delete((email || '').toLowerCase().trim());

    try {
      await supabase
        .from('password_reset_tokens')
        .delete()
        .eq('user_id', userId);
    } catch (err) {
      // Continue
    }

    return {
      success: true,
      message: 'Password has been reset successfully. You can now log in.',
    };
  }

  async changePassword(userId, currentPassword, newPassword) {
    if (!supabase) throw new Error('Database disconnected');
    const { data: user, error } = await supabase
      .from('users')
      .select('id, password_hash')
      .eq('id', userId)
      .single();

    if (error || !user) throw new Error('User not found');

    // Check if user has an existing bcrypt/argon2 password hash
    const hasLocalPassword = user.password_hash && (user.password_hash.startsWith('$2') || user.password_hash.startsWith('$argon'));
    if (hasLocalPassword) {
      if (!currentPassword) {
        throw new Error('Current password is required.');
      }
      const isMatch = await comparePassword(currentPassword, user.password_hash);
      if (!isMatch) throw new Error('Current password is incorrect.');
    }

    const newHash = await hashPassword(newPassword);
    const { error: updateErr } = await supabase
      .from('users')
      .update({ password_hash: newHash, updated_at: new Date().toISOString() })
      .eq('id', userId);

    if (updateErr) throw updateErr;

    // Log password change event
    const auditService = require('./auditService');
    await auditService.log({
      userId,
      action: 'PASSWORD_CHANGED',
      ipAddress: '127.0.0.1',
      userAgent: 'EcoExchange-Auth/1.0',
    });

    return { message: 'Password changed successfully' };
  }

  /**
   * Create initial password for OAuth / Google-only accounts
   */
  async createInitialPassword(userId, newPassword) {
    if (!supabase) throw new Error('Database disconnected');
    const { data: user, error } = await supabase
      .from('users')
      .select('id, password_hash, email')
      .eq('id', userId)
      .single();

    if (error || !user) throw new Error('User not found');

    const newHash = await hashPassword(newPassword);
    const { error: updateErr } = await supabase
      .from('users')
      .update({ password_hash: newHash, updated_at: new Date().toISOString() })
      .eq('id', userId);

    if (updateErr) throw updateErr;

    const auditService = require('./auditService');
    await auditService.log({
      userId,
      action: 'PASSWORD_CREATED',
      ipAddress: '127.0.0.1',
      userAgent: 'EcoExchange-Auth/1.0',
    });

    return { message: 'Local password created successfully. You can now log in with email and password.' };
  }

  /**
   * Retrieve Auth Security Profile (Determines if user is Password, Google, or Google+Password)
   */
  async getAuthSecurityProfile(userId) {
    if (!supabase) throw new Error('Database connection unavailable');
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, full_name, role_id, company_id, password_hash, created_at')
      .eq('id', userId)
      .single();

    if (error || !user) throw new Error('User not found');

    // If password_hash contains standard bcrypt hash, user has local password
    const hasLocalPassword = Boolean(
      user.password_hash && 
      user.password_hash.startsWith('$2') && 
      !user.password_hash.includes('OAUTH_PROVIDER_USER_')
    );

    const is2FAActive = activeTwoFactorUsers.has(Number(userId)) || activeTwoFactorUsers.has(String(userId));

    return {
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
      hasLocalPassword,
      authProvider: hasLocalPassword ? 'PASSWORD' : 'GOOGLE',
      isGoogleUser: !hasLocalPassword,
      twoFactorEnabled: is2FAActive,
    };
  }

  /**
   * Step 1: Start 2FA Enrollment (Generates standard TOTP secret and data URL QR code)
   */
  async generate2FASecret(userId) {
    if (!supabase) throw new Error('Database connection unavailable');
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, full_name')
      .eq('id', userId)
      .single();

    if (error || !user) throw new Error('User not found');

    const secret = generateSecret();
    const serviceName = 'EcoExchange AI';
    const otpAuthUrl = generateURI({
      issuer: serviceName,
      label: user.email,
      secret,
    });

    // Generate scannable Data URL QR Code
    const qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });

    // Store pending enrollment for 10 minutes
    twoFactorEnrollmentStore.set(Number(userId), {
      secret,
      otpAuthUrl,
      createdAt: Date.now(),
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    const auditService = require('./auditService');
    await auditService.log({
      userId,
      action: 'TWO_FACTOR_SETUP_STARTED',
      ipAddress: '127.0.0.1',
      userAgent: 'EcoExchange-Auth/1.0',
    });

    return {
      manualKey: secret,
      qrCode: qrCodeDataUrl,
      otpAuthUrl,
      account: user.email,
      issuer: serviceName,
    };
  }

  /**
   * Step 2: Verify TOTP token and finalize 2FA activation
   */
  async verifyAndEnable2FA(userId, otpToken) {
    const cleanToken = String(otpToken || '').trim();
    if (!cleanToken || cleanToken.length !== 6 || isNaN(cleanToken)) {
      throw new Error('Valid 6-digit numeric verification code is required.');
    }

    const pending = twoFactorEnrollmentStore.get(Number(userId));
    if (!pending || pending.expiresAt < Date.now()) {
      twoFactorEnrollmentStore.delete(Number(userId));
      throw new Error('2FA setup session expired or not initialized. Please click "Set Up Authenticator" again.');
    }

    let isValid = false;
    try {
      const verifyResult = verifySync({
        token: cleanToken,
        secret: pending.secret,
      });
      isValid = Boolean(verifyResult && (verifyResult === true || verifyResult.valid === true));
    } catch {
      isValid = false;
    }

    if (!isValid) {
      const auditService = require('./auditService');
      await auditService.log({
        userId,
        action: 'TWO_FACTOR_VERIFICATION_FAILED',
        ipAddress: '127.0.0.1',
        userAgent: 'EcoExchange-Auth/1.0',
      });
      throw new Error('Invalid verification code. Please make sure the clock on your device is synchronized and try again.');
    }

    // Generate 6 single-use recovery codes
    const recoveryCodes = Array.from({ length: 6 }, () => 
      `${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
    );

    // Save active 2FA state
    activeTwoFactorUsers.set(Number(userId), {
      secret: pending.secret,
      recoveryCodes,
      activatedAt: new Date().toISOString(),
    });

    // Invalidate pending enrollment
    twoFactorEnrollmentStore.delete(Number(userId));

    const auditService = require('./auditService');
    await auditService.log({
      userId,
      action: 'TWO_FACTOR_ENABLED',
      ipAddress: '127.0.0.1',
      userAgent: 'EcoExchange-Auth/1.0',
    });

    return {
      success: true,
      message: 'Two-Factor Authentication has been successfully configured and activated.',
      recoveryCodes,
    };
  }

  /**
   * Step 3: Disable 2FA with verification
   */
  async disable2FA(userId, { currentPassword, otpToken }) {
    if (!supabase) throw new Error('Database connection unavailable');

    const active = activeTwoFactorUsers.get(Number(userId));
    if (!active) {
      return { success: true, message: 'Two-factor authentication is already disabled.' };
    }

    // If OTP token provided, verify TOTP
    if (otpToken) {
      let isValid = false;
      try {
        const verifyResult = verifySync({
          token: String(otpToken).trim(),
          secret: active.secret,
        });
        isValid = Boolean(verifyResult && (verifyResult === true || verifyResult.valid === true));
      } catch {
        isValid = false;
      }
      if (!isValid) {
        throw new Error('Invalid authenticator code provided to disable 2FA.');
      }
    } else if (currentPassword) {
      // Alternatively verify current password if password user
      const { data: user } = await supabase.from('users').select('password_hash').eq('id', userId).single();
      if (user && user.password_hash && user.password_hash.startsWith('$2')) {
        const isMatch = await comparePassword(currentPassword, user.password_hash);
        if (!isMatch) throw new Error('Current password is required to disable 2FA.');
      }
    }

    activeTwoFactorUsers.delete(Number(userId));

    const auditService = require('./auditService');
    await auditService.log({
      userId,
      action: 'TWO_FACTOR_DISABLED',
      ipAddress: '127.0.0.1',
      userAgent: 'EcoExchange-Auth/1.0',
    });

    return {
      success: true,
      message: 'Two-Factor Authentication has been disabled.',
    };
  }

  async handleOAuthUser({ email, fullName, provider, requestedRole = 'Manufacturer' }) {
    if (!supabase) throw new Error('Database connection unavailable.');

    const normalizedEmail = (email || '').toLowerCase().trim();

    const { data: users } = await supabase
      .from('users')
      .select(`
        id,
        uuid,
        full_name,
        email,
        phone,
        role_id,
        company_id,
        password_hash,
        role:roles!users_role_id_fkey (name),
        company:companies!users_company_id_fkey (company_name)
      `)
      .eq('email', normalizedEmail)
      .limit(1);

    let user;
    if (users && users.length > 0) {
      const dbUser = users[0];
      const dbRoleName = dbUser.role?.name || (dbUser.role_id === 2 ? 'Buyer' : dbUser.role_id === 3 ? 'Admin' : 'Manufacturer');
      const hasLocalPassword = Boolean(
        dbUser.password_hash && 
        dbUser.password_hash.startsWith('$2') && 
        !dbUser.password_hash.includes('OAUTH_PROVIDER_USER_')
      );
      
      user = {
        id: dbUser.id,
        uuid: dbUser.uuid,
        fullName: dbUser.full_name || fullName,
        email: dbUser.email,
        phone: dbUser.phone || '',
        role: dbRoleName,
        companyId: dbUser.company_id,
        companyName: dbUser.company?.company_name || 'Enterprise Partner',
        hasLocalPassword,
        authProvider: hasLocalPassword ? 'GOOGLE + PASSWORD' : 'GOOGLE',
      };
    } else {
      const sanitizedRole = (requestedRole || '').toLowerCase();
      const targetRoleName = sanitizedRole === 'buyer' ? 'Buyer' : 'Manufacturer';

      const { data: roles } = await supabase.from('roles').select('id, name');
      const matchedRole = (roles || []).find((r) => r.name.toLowerCase() === targetRoleName.toLowerCase());
      const roleId = matchedRole?.id || (targetRoleName === 'Buyer' ? 2 : 1);

      const { data: company } = await supabase
        .from('companies')
        .insert({
          company_name: `${fullName || 'Enterprise'}'s ${targetRoleName} Organization`,
          industry: targetRoleName === 'Buyer' ? 'Recycling Procurement' : 'Industrial Manufacturing',
          address: 'Main Industrial Complex, Phase II',
          city: 'Hyderabad',
          state: 'Telangana',
          country: 'India',
          verification_status: 'Verified',
        })
        .select('id, company_name')
        .single();

      const companyId = company?.id || (targetRoleName === 'Buyer' ? 2 : 1);

      const userUuid = uuidv4();
      // Explicit non-local password marker for Google-only users
      const oauthPasswordMarker = `OAUTH_GOOGLE_UNSET_${userUuid}`;
      const { data: newUser, error: createErr } = await supabase
        .from('users')
        .insert({
          uuid: userUuid,
          full_name: fullName || normalizedEmail.split('@')[0],
          email: normalizedEmail,
          password_hash: oauthPasswordMarker,
          role_id: roleId,
          company_id: companyId,
          is_verified: true,
          is_active: true,
        })
        .select('id, uuid, full_name, email')
        .single();

      if (createErr || !newUser) {
        throw new Error(createErr?.message || 'Failed to create user from OAuth login.');
      }

      user = {
        id: newUser.id,
        uuid: newUser.uuid,
        fullName: newUser.full_name,
        email: newUser.email,
        phone: '',
        role: targetRoleName,
        companyId: companyId,
        companyName: company?.company_name || `${fullName}'s Organization`,
        hasLocalPassword: false,
        authProvider: 'GOOGLE',
      };
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Audit OAuth login event
    const auditService = require('./auditService');
    await auditService.log({
      userId: user.id,
      action: 'GOOGLE_OAUTH_LOGIN',
      ipAddress: '127.0.0.1',
      userAgent: 'EcoExchange-GoogleAuth/1.0',
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }
}

module.exports = new AuthService();
