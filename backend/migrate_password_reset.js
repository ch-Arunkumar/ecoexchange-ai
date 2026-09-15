require('dotenv').config();
const { pool, supabase } = require('./config/postgres');

const migrateSQL = `
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  otp_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  attempts INT DEFAULT 0,
  verified_at TIMESTAMP WITH TIME ZONE,
  reset_token_hash VARCHAR(255),
  reset_token_expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pwd_reset_email ON password_reset_tokens(email);
CREATE INDEX IF NOT EXISTS idx_pwd_reset_user ON password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_pwd_reset_expires ON password_reset_tokens(expires_at);
`;

const runMigrations = async () => {
  try {
    console.log('🔄 Executing Password Reset Tokens Table Migration...');
    console.log(migrateSQL);
    console.log('✔ SQL prepared for PostgreSQL / Supabase SQL Editor execution.');
  } catch (error) {
    console.warn('⚠️ Migration Notice:', error.message);
  } finally {
    process.exit(0);
  }
};

if (require.main === module) {
  runMigrations();
}

module.exports = { migrateSQL };
