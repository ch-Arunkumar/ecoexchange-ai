const crypto = require('crypto');

/**
 * Generate a cryptographically secure numeric OTP
 * @param {number} digits Length of OTP (default 6)
 * @returns {string} 6-digit string
 */
const generateOTP = (digits = 6) => {
  const min = Math.pow(10, digits - 1);
  const max = Math.pow(10, digits);
  const otpNumber = crypto.randomInt(min, max);
  return otpNumber.toString();
};

/**
 * Hash an OTP using SHA-256 with a salt or direct digest
 * @param {string} otp 
 * @returns {string} hex hash
 */
const hashOTP = (otp) => {
  if (!otp) return '';
  return crypto.createHash('sha256').update(otp.toString().trim()).digest('hex');
};

/**
 * Compare an incoming plaintext OTP against stored hash
 * @param {string} otp 
 * @param {string} storedHash 
 * @returns {boolean}
 */
const compareOTPHash = (otp, storedHash) => {
  if (!otp || !storedHash) return false;
  const computedHash = hashOTP(otp);
  return crypto.timingSafeEqual(
    Buffer.from(computedHash, 'utf-8'),
    Buffer.from(storedHash, 'utf-8')
  );
};

/**
 * Hash a general token (like reset token)
 * @param {string} token 
 * @returns {string}
 */
const hashToken = (token) => {
  if (!token) return '';
  return crypto.createHash('sha256').update(token.toString().trim()).digest('hex');
};

module.exports = {
  generateOTP,
  hashOTP,
  compareOTPHash,
  hashToken,
};
