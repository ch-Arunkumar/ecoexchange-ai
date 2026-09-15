const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('FATAL: JWT_SECRET environment variable is required.');
  }
  return secret;
};

const getRefreshSecret = () => {
  return process.env.REFRESH_SECRET || (getJwtSecret() + '_refresh_sec');
};

const getResetSecret = () => {
  return process.env.RESET_TOKEN_SECRET || (getJwtSecret() + '_pwd_reset_sec');
};

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
const REFRESH_EXPIRES_IN = process.env.REFRESH_EXPIRES_IN || '7d';
const RESET_EXPIRES_IN = '15m';

const generateAccessToken = (payload) => {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, getRefreshSecret(), { expiresIn: REFRESH_EXPIRES_IN });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, getJwtSecret());
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, getRefreshSecret());
};

/**
 * Generate a short-lived password reset token (15 mins)
 * Strictly scoped with purpose: 'password_reset'
 */
const generatePasswordResetToken = (payload) => {
  return jwt.sign(
    {
      id: payload.id,
      email: payload.email,
      purpose: 'password_reset',
    },
    RESET_SECRET,
    { expiresIn: RESET_EXPIRES_IN }
  );
};

/**
 * Verify and decode a password reset token
 */
const verifyPasswordResetToken = (token) => {
  try {
    const decoded = jwt.verify(token, RESET_SECRET);
    if (!decoded || decoded.purpose !== 'password_reset') {
      throw new Error('Invalid password reset token');
    }
    return decoded;
  } catch (err) {
    throw new Error('Invalid or expired password reset token');
  }
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
};
