const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const validateRequest = require('../middleware/validateRequest');
const {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateVerifyOTP,
  validateResendOTP,
  validateResetPassword,
  validateChangePassword,
  validateCreateInitialPassword,
} = require('../validators/authValidator');

// Rate limiting for recovery & verification endpoints
const recoveryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 attempts per IP per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'fail',
    message: 'Too many requests. Please try again in 15 minutes.',
  },
});

// 1. Registration Flow
router.post('/register', validateRegister, validateRequest, (req, res) => authController.register(req, res));
router.post('/verify-registration-otp', recoveryLimiter, validateVerifyOTP, validateRequest, (req, res) => authController.verifyRegistrationOTP(req, res));
router.post('/resend-registration-otp', recoveryLimiter, validateResendOTP, validateRequest, (req, res) => authController.resendRegistrationOTP(req, res));

// 2. Authentication Flow
router.post('/login', validateLogin, validateRequest, (req, res) => authController.login(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));
router.post('/refresh-token', (req, res) => authController.refreshToken(req, res));

// 3. Password Recovery Flow
router.post('/forgot-password', recoveryLimiter, validateForgotPassword, validateRequest, (req, res) => authController.forgotPassword(req, res));
router.post('/verify-reset-otp', recoveryLimiter, validateVerifyOTP, validateRequest, (req, res) => authController.verifyOTP(req, res));
router.post('/verify-otp', recoveryLimiter, validateVerifyOTP, validateRequest, (req, res) => authController.verifyOTP(req, res));
router.post('/resend-reset-otp', recoveryLimiter, validateResendOTP, validateRequest, (req, res) => authController.resendOTP(req, res));
router.post('/resend-otp', recoveryLimiter, validateResendOTP, validateRequest, (req, res) => authController.resendOTP(req, res));
router.post('/reset-password', recoveryLimiter, validateResetPassword, validateRequest, (req, res) => authController.resetPassword(req, res));

// 4. OAuth Endpoints
router.get('/google', (req, res) => authController.googleInitiate(req, res));
router.get('/google/callback', (req, res) => authController.googleCallback(req, res));
router.post('/google/token', (req, res) => authController.googleTokenLogin(req, res));
router.get('/microsoft', (req, res) => authController.microsoftInitiate(req, res));
router.get('/microsoft/callback', (req, res) => authController.microsoftCallback(req, res));

// 5. Protected Auth Endpoints
router.get('/me', authenticate, (req, res) => authController.me(req, res));
router.get('/security-profile', authenticate, (req, res) => authController.getSecurityProfile(req, res));
router.post('/change-password', authenticate, validateChangePassword, validateRequest, (req, res) => authController.changePassword(req, res));
router.post('/create-password', authenticate, validateCreateInitialPassword, validateRequest, (req, res) => authController.createInitialPassword(req, res));

// 6. Cryptographic 2FA / TOTP Endpoints
router.post('/2fa/generate', authenticate, (req, res) => authController.generate2FA(req, res));
router.post('/2fa/verify', authenticate, (req, res) => authController.verify2FA(req, res));
router.post('/2fa/disable', authenticate, (req, res) => authController.disable2FA(req, res));

module.exports = router;
