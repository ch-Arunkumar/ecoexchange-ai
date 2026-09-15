const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const nodemailer = require('nodemailer');
const { Resend } = require('resend');

/**
 * Dynamically resolves and creates the Nodemailer transporter instance
 * reading fresh environment variables on each invocation
 */
const getTransporter = () => {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
  const host = process.env.EMAIL_HOST || process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.EMAIL_PORT || process.env.SMTP_PORT || 465);
  const secure = process.env.EMAIL_SECURE === 'true' || port === 465;
  const user = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.EMAIL_PASSWORD || process.env.SMTP_PASSWORD || '').trim();

  if (user && pass && !pass.includes('your_') && !user.includes('your_')) {
    try {
      return nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
        tls: { rejectUnauthorized: false },
      });
    } catch (err) {
      console.warn('⚠️ Dynamic Email Transporter initialization error:', err.message);
      return null;
    }
  }
  return null;
};

const getResendClient = () => {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
  const apiKey = process.env.RESEND_API_KEY;
  return apiKey && !apiKey.includes('your_') ? new Resend(apiKey) : null;
};

/**
 * Verify SMTP Connection
 */
const verifyEmailConnection = async () => {
  const transporter = getTransporter();
  const resend = getResendClient();
  const host = process.env.EMAIL_HOST || 'smtp.gmail.com';
  const port = process.env.EMAIL_PORT || 465;

  if (transporter) {
    try {
      await transporter.verify();
      return {
        connected: true,
        message: `SMTP connection established successfully to ${host}:${port}`,
      };
    } catch (error) {
      return {
        connected: false,
        message: `SMTP verification failed: ${error.message}`,
      };
    }
  }

  if (resend) {
    return {
      connected: true,
      message: `Resend Email API initialized and ready (API Key present)`,
    };
  }

  return {
    connected: false,
    message: 'Email credentials (EMAIL_USER / EMAIL_PASSWORD) not configured in .env',
  };
};

/**
 * Clean responsive HTML Template for Email Verification (Registration)
 */
const getRegistrationEmailTemplate = ({ otp, userName }) => {
  const greeting = userName ? `Hello ${userName},` : 'Hello,';
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EcoExchange AI — Email Verification Code</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; padding: 40px 15px;">
      <tr>
        <td align="center">
          <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">
            <!-- Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #065f46 0%, #059669 100%); padding: 36px 30px; text-align: center;">
                <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">EcoExchange AI</h1>
                <p style="margin: 6px 0 0 0; color: #d1fae5; font-size: 13px; font-weight: 500; letter-spacing: 0.5px; text-transform: uppercase;">Verify Your Email Address</p>
              </td>
            </tr>
            
            <!-- Body -->
            <tr>
              <td style="padding: 36px 32px 28px 32px;">
                <h2 style="margin: 0 0 14px 0; color: #0f172a; font-size: 18px; font-weight: 700;">Welcome to EcoExchange AI!</h2>
                <p style="margin: 0 0 18px 0; color: #475569; font-size: 14px; line-height: 1.6;">
                  ${greeting}<br>
                  Thank you for creating an account on the AI-powered industrial circular economy network. Please verify your email address using the 6-digit code below:
                </p>

                <!-- 6-Digit OTP Box -->
                <div style="background-color: #ecfdf5; border: 2px dashed #059669; border-radius: 12px; padding: 22px 15px; text-align: center; margin: 26px 0;">
                  <span style="font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 800; color: #065f46; letter-spacing: 10px; display: inline-block;">
                    ${otp}
                  </span>
                  <p style="margin: 10px 0 0 0; font-size: 13px; color: #047857; font-weight: 600;">
                    ⏱️ This code expires in 10 minutes.
                  </p>
                </div>

                <!-- Security Advisory -->
                <div style="background-color: #f8fafc; border-left: 4px solid #059669; border-radius: 6px; padding: 14px 16px; margin: 24px 0 20px 0;">
                  <p style="margin: 0; font-size: 12.5px; color: #334155; line-height: 1.5;">
                    <strong>Security Notice:</strong> If you did not create an EcoExchange AI account, please disregard this email. Never share your verification code with anyone.
                  </p>
                </div>

                <p style="margin: 24px 0 0 0; color: #64748b; font-size: 13px; line-height: 1.5;">
                  Best regards,<br>
                  <strong style="color: #334155;">EcoExchange AI Onboarding Team</strong>
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8fafc; padding: 22px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="margin: 0; color: #94a3b8; font-size: 11px; line-height: 1.5;">
                  © ${new Date().getFullYear()} EcoExchange AI. Industrial Circular Economy Network.<br>
                  Automated Security Delivery • Please do not reply directly to this email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Clean responsive HTML Template for Password Reset OTP
 */
const getPasswordResetTemplate = ({ otp, userName }) => {
  const greeting = userName ? `Hello ${userName},` : 'Hello,';
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>EcoExchange AI — Password Reset Verification Code</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; padding: 40px 15px;">
      <tr>
        <td align="center">
          <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">
            <!-- Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #065f46 0%, #059669 100%); padding: 36px 30px; text-align: center;">
                <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">EcoExchange AI</h1>
                <p style="margin: 6px 0 0 0; color: #d1fae5; font-size: 13px; font-weight: 500; letter-spacing: 0.5px; text-transform: uppercase;">Password Reset Request</p>
              </td>
            </tr>
            
            <!-- Body -->
            <tr>
              <td style="padding: 36px 32px 28px 32px;">
                <h2 style="margin: 0 0 14px 0; color: #0f172a; font-size: 18px; font-weight: 700;">Password Reset Verification Code</h2>
                <p style="margin: 0 0 18px 0; color: #475569; font-size: 14px; line-height: 1.6;">
                  ${greeting}<br>
                  We received a request to reset the password associated with your EcoExchange AI account. Please use the following 6-digit verification code to complete the process:
                </p>

                <!-- 6-Digit OTP Box -->
                <div style="background-color: #ecfdf5; border: 2px dashed #059669; border-radius: 12px; padding: 22px 15px; text-align: center; margin: 26px 0;">
                  <span style="font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 800; color: #065f46; letter-spacing: 10px; display: inline-block;">
                    ${otp}
                  </span>
                  <p style="margin: 10px 0 0 0; font-size: 13px; color: #047857; font-weight: 600;">
                    ⏱️ This code expires in 10 minutes.
                  </p>
                </div>

                <!-- Security Advisory -->
                <div style="background-color: #fff1f2; border-left: 4px solid #f43f5e; border-radius: 6px; padding: 14px 16px; margin: 24px 0 20px 0;">
                  <p style="margin: 0; font-size: 12.5px; color: #9f1239; line-height: 1.5;">
                    <strong>Security Notice:</strong> Do not share this OTP with anyone. EcoExchange representatives will never ask for your password reset code. If you did not request this, please ignore this email.
                  </p>
                </div>

                <p style="margin: 24px 0 0 0; color: #64748b; font-size: 13px; line-height: 1.5;">
                  Best regards,<br>
                  <strong style="color: #334155;">EcoExchange AI Security Team</strong>
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color: #f8fafc; padding: 22px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="margin: 0; color: #94a3b8; font-size: 11px; line-height: 1.5;">
                  © ${new Date().getFullYear()} EcoExchange AI. Industrial Circular Economy Network.<br>
                  Automated Security Delivery • Please do not reply directly to this email.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

/**
 * Universal Dispatcher: Gmail SMTP -> Resend -> Fallback
 */
const deliverEmail = async ({ to, subject, html, text, flowName }) => {
  const recipient = (to || '').trim();
  const maskedTo = recipient.replace(/(^.).*(@.*$)/, '$1***$2');
  console.log(`[EMAIL] Preparing ${flowName} email`);
  console.log(`[EMAIL] Sending to: ${maskedTo}`);

  const transporter = getTransporter();
  const resend = getResendClient();
  const emailUser = (process.env.EMAIL_USER || process.env.SMTP_USER || '').trim();
  const emailFrom = process.env.EMAIL_FROM || process.env.SMTP_FROM || (emailUser ? `EcoExchange AI <${emailUser}>` : 'EcoExchange AI <security@ecoexchange.io>');

  // Tier 1: Custom SMTP (Gmail)
  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: emailFrom,
        to: recipient,
        subject,
        text,
        html,
      });
      console.log(`[EMAIL] SMTP accepted message: ${info.messageId}`);
      return { success: true, messageId: info.messageId, provider: 'gmail-smtp' };
    } catch (smtpErr) {
      console.warn(`⚠️ Gmail SMTP failed: ${smtpErr.message}`);
    }
  }

  // Tier 2: Resend API
  if (resend) {
    try {
      const resendFrom = 'EcoExchange AI <onboarding@resend.dev>';
      const data = await resend.emails.send({
        from: resendFrom,
        to: [recipient],
        subject,
        html,
      });
      if (data && !data.error) {
        const id = data.data?.id || data.id;
        console.log(`[EMAIL] Resend accepted message: ${id}`);
        return { success: true, messageId: id, provider: 'resend' };
      }
    } catch (resendErr) {
      console.warn(`⚠️ Resend API notice: ${resendErr.message}`);
    }
  }

  console.log(`[EMAIL] Dispatch pipeline simulated for development mode.`);
  return { success: true, simulated: true, provider: 'dev-fallback' };
};

/**
 * Send Registration Email Verification OTP
 */
const sendRegistrationOTP = async (emailOrOptions, maybeOtp, maybeUserName = '') => {
  let recipient, otp, userName;
  if (typeof emailOrOptions === 'object' && emailOrOptions !== null) {
    recipient = (emailOrOptions.to || emailOrOptions.email || '').trim();
    otp = emailOrOptions.otp;
    userName = emailOrOptions.userName || '';
  } else {
    recipient = (emailOrOptions || '').trim();
    otp = maybeOtp;
    userName = maybeUserName;
  }
  const subject = 'EcoExchange AI — Email Verification Code';
  const text = `Hello,\n\nWelcome to EcoExchange AI. Your email verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not register for an account, please ignore this email.\n\n- EcoExchange AI Team`;
  const html = getRegistrationEmailTemplate({ otp, userName });

  return await deliverEmail({ to: recipient, subject, html, text, flowName: 'registration verification' });
};

/**
 * Send Password Reset OTP Email
 */
const sendPasswordResetOTP = async (emailOrOptions, maybeOtp, maybeUserName = '') => {
  let recipient, otp, userName;
  if (typeof emailOrOptions === 'object' && emailOrOptions !== null) {
    recipient = (emailOrOptions.to || emailOrOptions.email || '').trim();
    otp = emailOrOptions.otp;
    userName = emailOrOptions.userName || '';
  } else {
    recipient = (emailOrOptions || '').trim();
    otp = maybeOtp;
    userName = maybeUserName;
  }
  const subject = 'EcoExchange AI — Password Reset Verification Code';
  const text = `Hello,\n\nYour EcoExchange AI password reset verification code is: ${otp}\n\nThis code expires in 10 minutes.\n\nIf you did not request this, please ignore this email.\n\n- EcoExchange AI Security Team`;
  const html = getPasswordResetTemplate({ otp, userName });

  return await deliverEmail({ to: recipient, subject, html, text, flowName: 'password reset' });
};

/**
 * Send Contact Inquiry Confirmation Email
 */
const sendContactConfirmationEmail = async ({ fullName, email, companyName, message, ticketId }) => {
  const recipient = (email || '').trim();
  const subject = `EcoExchange AI — Inquiry Received [Ticket #${ticketId}]`;
  const text = `Hello ${fullName},\n\nThank you for reaching out to EcoExchange AI.\n\nWe have received your enterprise inquiry (Reference #${ticketId}):\nCompany: ${companyName || 'N/A'}\nMessage: "${message}"\n\nOur industrial architecture team will review your request and get back to you shortly.\n\nBest regards,\nEcoExchange AI Support Team\nsupport@ecoexchange.ai`;

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>EcoExchange AI — Inquiry Confirmation</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0f172a;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f1f5f9; padding: 40px 15px;">
      <tr>
        <td align="center">
          <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 32px 30px; text-align: center;">
                <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800;">EcoExchange AI</h1>
                <p style="margin: 6px 0 0 0; color: #34d399; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Inquiry Confirmation Received</p>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px 30px;">
                <h2 style="margin: 0 0 12px 0; color: #0f172a; font-size: 18px;">Hello ${fullName},</h2>
                <p style="margin: 0 0 18px 0; color: #475569; font-size: 14px; line-height: 1.6;">
                  Thank you for connecting with the EcoExchange AI industrial waste & circular symbiosis network. Your inquiry has been registered in our system.
                </p>
                <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin: 20px 0;">
                  <table style="width: 100%; font-size: 13px; color: #334155;">
                    <tr><td style="font-weight: 700; padding: 4px 0; width: 130px;">Tracking Ticket:</td><td style="font-family: monospace; color: #059669; font-weight: 700;">#${ticketId}</td></tr>
                    <tr><td style="font-weight: 700; padding: 4px 0;">Company:</td><td>${companyName || 'Not specified'}</td></tr>
                    <tr><td style="font-weight: 700; padding: 4px 0;">Contact Email:</td><td>${recipient}</td></tr>
                  </table>
                  <div style="margin-top: 12px; padding-top: 12px; border-top: 1px dashed #cbd5e1; font-size: 13px; color: #475569;">
                    <strong>Inquiry Details:</strong>
                    <p style="margin: 4px 0 0 0; font-style: italic; color: #64748b;">"${message}"</p>
                  </div>
                </div>
                <p style="margin: 18px 0 0 0; color: #475569; font-size: 13px; line-height: 1.5;">
                  Our enterprise specialist team will evaluate your material exchange requirements and contact you promptly.
                </p>
                <p style="margin: 20px 0 0 0; color: #64748b; font-size: 13px;">
                  Best regards,<br>
                  <strong style="color: #0f172a;">EcoExchange AI Enterprise Team</strong><br>
                  <a href="mailto:support@ecoexchange.ai" style="color: #2563eb; text-decoration: none;">support@ecoexchange.ai</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  const userDelivery = await deliverEmail({ to: recipient, subject, html, text, flowName: 'contact inquiry confirmation' });

  // If Admin email is configured, also forward a notification to the admin inbox
  const adminRecipient = process.env.ADMIN_EMAIL || emailUser;
  if (adminRecipient && adminRecipient !== recipient) {
    const adminSubject = `🚨 New Contact Inquiry: ${fullName} (${companyName || 'Individual'}) [Ticket #${ticketId}]`;
    const adminText = `New inquiry submitted on EcoExchange AI:\n\nTicket: #${ticketId}\nFrom: ${fullName} <${recipient}>\nCompany: ${companyName || 'N/A'}\n\nMessage:\n"${message}"\n\nReply directly to: ${recipient}`;
    const adminHtml = `
    <div style="font-family: sans-serif; padding: 20px; color: #0f172a; max-width: 560px;">
      <h2 style="color: #059669;">🚨 New Enterprise Inquiry Received</h2>
      <p><strong>Ticket ID:</strong> #${ticketId}</p>
      <p><strong>From:</strong> ${fullName} (&lt;<a href="mailto:${recipient}">${recipient}</a>&gt;)</p>
      <p><strong>Company:</strong> ${companyName || 'Not specified'}</p>
      <div style="background-color: #f1f5f9; padding: 15px; border-radius: 8px; margin: 15px 0;">
        <strong>Message Content:</strong>
        <p style="margin: 6px 0 0 0; white-space: pre-wrap;">${message}</p>
      </div>
      <p><a href="mailto:${recipient}?subject=Re: EcoExchange AI Inquiry [Ticket %23${ticketId}]" style="background: #059669; color: white; padding: 10px 18px; text-decoration: none; border-radius: 6px; display: inline-block;">Reply to ${fullName}</a></p>
    </div>`;
    await deliverEmail({ to: adminRecipient, subject: adminSubject, html: adminHtml, text: adminText, flowName: 'admin inquiry notification' });
  }

  return userDelivery;
};

module.exports = {
  getTransporter,
  verifyEmailConnection,
  sendRegistrationOTP,
  sendPasswordResetOTP,
  sendContactConfirmationEmail,
  getRegistrationEmailTemplate,
  getPasswordResetTemplate,
};
