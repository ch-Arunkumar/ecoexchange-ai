const { body } = require('express-validator');

const validateRegister = [
  body('email')
    .isEmail()
    .withMessage('Valid email address is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .escape(),
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .escape(),
  body('role')
    .optional()
    .isIn(['Manufacturer', 'Buyer', 'manufacturer', 'buyer'])
    .withMessage('Role must be either Manufacturer or Buyer'),
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Valid email address is required')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

const validateForgotPassword = [
  body('email')
    .isEmail()
    .withMessage('Valid email address is required')
    .normalizeEmail(),
];

const validateVerifyOTP = [
  body('email')
    .isEmail()
    .withMessage('Valid email address is required')
    .normalizeEmail(),
  body('otp')
    .trim()
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP code must be exactly 6 digits')
    .isNumeric()
    .withMessage('OTP code must be numeric'),
];

const validateResendOTP = [
  body('email')
    .isEmail()
    .withMessage('Valid email address is required')
    .normalizeEmail(),
];

const validateResetPassword = [
  body('resetToken')
    .notEmpty()
    .withMessage('Password reset authorization token is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

const validateChangePassword = [
  body('currentPassword')
    .optional({ checkFalsy: true }),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

const validateCreateInitialPassword = [
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

module.exports = {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateVerifyOTP,
  validateResendOTP,
  validateResetPassword,
  validateChangePassword,
  validateCreateInitialPassword,
};
