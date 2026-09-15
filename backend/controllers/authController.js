const authService = require('../services/authService');

class AuthController {
  async register(req, res, next) {
    try {
      const result = await authService.register(req.body);
      res.status(201).json({
        status: 'success',
        message: result.message,
        data: result.user,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async verifyRegistrationOTP(req, res) {
    try {
      const { email, otp } = req.body;
      const result = await authService.verifyRegistrationOTP(email, otp);
      res.status(200).json({
        status: 'success',
        success: true,
        message: result.message,
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async resendRegistrationOTP(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.resendRegistrationOTP(email);
      res.status(200).json({
        status: 'success',
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      res.status(401).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async logout(req, res) {
    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully.',
    });
  }

  async me(req, res) {
    try {
      const { supabase } = require('../config/postgres');
      if (supabase && req.user?.id) {
        const { data: dbUser } = await supabase
          .from('users')
          .select(`
            id, uuid, full_name, email, phone, role_id, company_id, profile_image, is_verified, is_active,
            role:roles!users_role_id_fkey (name),
            company:companies!users_company_id_fkey (company_name)
          `)
          .eq('id', req.user.id)
          .single();

        if (dbUser) {
          const roleName = dbUser.role?.name || req.user.role || (dbUser.role_id === 2 ? 'Buyer' : dbUser.role_id === 3 ? 'Admin' : 'Manufacturer');
          return res.status(200).json({
            status: 'success',
            data: {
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
              is_verified: dbUser.is_verified !== false,
            },
          });
        }
      }
      res.status(200).json({
        status: 'success',
        data: req.user,
      });
    } catch (err) {
      res.status(200).json({
        status: 'success',
        data: req.user,
      });
    }
  }

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      res.status(401).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async verifyOTP(req, res) {
    try {
      const { email, otp } = req.body;
      const result = await authService.verifyOTP(email, otp);
      res.status(200).json({
        status: 'success',
        success: true,
        resetToken: result.resetToken,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async resendOTP(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.resendOTP(email);
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async resetPassword(req, res) {
    try {
      const { resetToken, newPassword } = req.body;
      const result = await authService.resetPassword(resetToken, newPassword);
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await authService.changePassword(req.user.id, currentPassword, newPassword);
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async createInitialPassword(req, res) {
    try {
      const { newPassword } = req.body;
      const result = await authService.createInitialPassword(req.user.id, newPassword);
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async getSecurityProfile(req, res) {
    try {
      const profile = await authService.getAuthSecurityProfile(req.user.id);
      res.status(200).json({
        status: 'success',
        data: profile,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async generate2FA(req, res) {
    try {
      const result = await authService.generate2FASecret(req.user.id);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async verify2FA(req, res) {
    try {
      const { otpToken } = req.body;
      const result = await authService.verifyAndEnable2FA(req.user.id, otpToken);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async disable2FA(req, res) {
    try {
      const { currentPassword, otpToken } = req.body;
      const result = await authService.disable2FA(req.user.id, { currentPassword, otpToken });
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  googleInitiate(req, res) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    const host = req.get('host');
    const defaultCallback = `${protocol}://${host}/api/v1/auth/google/callback`;
    const redirectUri = process.env.GOOGLE_CALLBACK_URL || defaultCallback;
    const frontendUrl = process.env.CLIENT_URL || 'https://ecoexchange-ai.vercel.app';

    if (!clientId || !clientId.trim()) {
      return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Google Client ID is missing in backend .env file')}`);
    }
    const requestedRole = req.query.role || 'Manufacturer';
    const state = encodeURIComponent(JSON.stringify({ role: requestedRole }));

    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=profile%20email&state=${state}`;
    res.redirect(url);
  }

  async googleCallback(req, res) {
    const { code, state, error } = req.query;
    const frontendUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    if (error || !code) {
      return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error || 'Google login cancelled')}`);
    }

    try {
      let requestedRole = 'Manufacturer';
      if (state) {
        try {
          const parsedState = JSON.parse(decodeURIComponent(state));
          if (parsedState && parsedState.role) requestedRole = parsedState.role;
        } catch (e) {
          console.warn('⚠️ Could not parse OAuth state:', e.message);
        }
      }

      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const redirectUri = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/v1/auth/google/callback';

      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || 'Failed to exchange authorization code with Google.');
      }

      const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const profile = await profileRes.json();

      if (!profile.email) {
        throw new Error('Google did not return a valid email address.');
      }

      const authData = await authService.handleOAuthUser({
        email: profile.email,
        fullName: profile.name || profile.given_name || 'Google User',
        provider: 'google',
        requestedRole,
      });

      const redirectParams = new URLSearchParams({
        token: authData.accessToken,
        refresh: authData.refreshToken,
        user: JSON.stringify(authData.user),
      });

      res.redirect(`${frontendUrl}/login?${redirectParams.toString()}`);
    } catch (err) {
      res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(err.message || 'Google OAuth failed')}`);
    }
  }

  async googleTokenLogin(req, res) {
    try {
      const { credential, role } = req.body;

      if (!credential) {
        return res.status(400).json({ status: 'fail', message: 'Google credential token is required.' });
      }

      // Verify the Google ID token
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const tokenInfoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
      const tokenInfo = await tokenInfoRes.json();

      if (!tokenInfoRes.ok || tokenInfo.aud !== clientId) {
        throw new Error('Invalid Google credential token.');
      }

      if (!tokenInfo.email) {
        throw new Error('Google did not return a valid email address.');
      }

      const requestedRole = role || 'Manufacturer';

      const authData = await authService.handleOAuthUser({
        email: tokenInfo.email,
        fullName: tokenInfo.name || tokenInfo.given_name || 'Google User',
        provider: 'google',
        requestedRole,
      });

      res.json({
        status: 'success',
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
        user: authData.user,
      });
    } catch (err) {
      console.error('❌ Google token login error:', err.message);
      res.status(401).json({
        status: 'fail',
        message: err.message || 'Google sign-in failed.',
      });
    }
  }

  microsoftInitiate(req, res) {
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const redirectUri = process.env.MICROSOFT_CALLBACK_URL || 'http://localhost:5000/api/v1/auth/microsoft/callback';
    if (!clientId) {
      return res.status(400).send('Microsoft Client ID is missing in server environment variables.');
    }
    const url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=openid%20profile%20email`;
    res.redirect(url);
  }

  async microsoftCallback(req, res) {
    const { code, error } = req.query;
    const frontendUrl = process.env.CLIENT_URL || 'http://localhost:5173';

    if (error || !code) {
      return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error || 'Microsoft login cancelled')}`);
    }

    try {
      const clientId = process.env.MICROSOFT_CLIENT_ID;
      const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
      const redirectUri = process.env.MICROSOFT_CALLBACK_URL || 'http://localhost:5000/api/v1/auth/microsoft/callback';

      const tokenRes = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = await tokenRes.json();
      if (!tokenRes.ok || !tokenData.access_token) {
        throw new Error(tokenData.error_description || 'Failed to exchange authorization code with Microsoft.');
      }

      const profileRes = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const profile = await profileRes.json();

      const email = profile.mail || profile.userPrincipalName;
      if (!email) {
        throw new Error('Microsoft did not return a valid email address.');
      }

      const authData = await authService.handleOAuthUser({
        email,
        fullName: profile.displayName || 'Microsoft User',
        provider: 'microsoft',
      });

      const redirectParams = new URLSearchParams({
        token: authData.accessToken,
        refresh: authData.refreshToken,
        user: JSON.stringify(authData.user),
      });

      res.redirect(`${frontendUrl}/login?${redirectParams.toString()}`);
    } catch (err) {
      res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(err.message || 'Microsoft OAuth failed')}`);
    }
  }
}

module.exports = new AuthController();
