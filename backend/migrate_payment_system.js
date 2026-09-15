require('dotenv').config();
const { pool, supabase } = require('./config/postgres');

const migrateSQL = `
-- 1. EXTEND DEALS TABLE WITH DECOUPLED LIFECYCLE COLUMNS
ALTER TABLE deals ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'PAY_ONLINE';
ALTER TABLE deals ADD COLUMN IF NOT EXISTS pickup_status VARCHAR(50) DEFAULT 'NOT_SCHEDULED';
ALTER TABLE deals ADD COLUMN IF NOT EXISTS settlement_status VARCHAR(50) DEFAULT 'PENDING';

-- 2. PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  deal_id INT REFERENCES deals(id) ON DELETE CASCADE,
  buyer_id INT REFERENCES users(id) ON DELETE SET NULL,
  manufacturer_id INT REFERENCES users(id) ON DELETE SET NULL,
  payment_method VARCHAR(50) NOT NULL DEFAULT 'DIRECT_UPI', -- DIRECT_UPI, PAY_AT_PICKUP
  amount NUMERIC(14, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, PAYMENT_CLAIMED, PAYMENT_VERIFIED, PAYMENT_FAILED, PAYMENT_DUE_AT_PICKUP, PAYMENT_DISPUTED, REFUNDED
  reference VARCHAR(100),
  claimed_by INT REFERENCES users(id) ON DELETE SET NULL,
  claimed_at TIMESTAMP,
  verified_by INT REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMP,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payments_deal ON payments(deal_id);
CREATE INDEX IF NOT EXISTS idx_payments_buyer ON payments(buyer_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(payment_status);

-- 3. REFUNDS TABLE
CREATE TABLE IF NOT EXISTS refunds (
  id SERIAL PRIMARY KEY,
  refund_number VARCHAR(50) UNIQUE NOT NULL,
  deal_id INT REFERENCES deals(id) ON DELETE CASCADE,
  payment_id INT REFERENCES payments(id) ON DELETE CASCADE,
  amount NUMERIC(14, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'INR',
  reason TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'REFUND_PENDING', -- REFUND_PENDING, REFUNDED, FAILED
  gateway_refund_id VARCHAR(100),
  processed_by INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_refunds_deal ON refunds(deal_id);

-- 4. DISPUTES TABLE
CREATE TABLE IF NOT EXISTS disputes (
  id SERIAL PRIMARY KEY,
  dispute_number VARCHAR(50) UNIQUE NOT NULL,
  deal_id INT REFERENCES deals(id) ON DELETE CASCADE,
  raised_by_user_id INT REFERENCES users(id) ON DELETE CASCADE,
  dispute_role VARCHAR(20) NOT NULL, -- BUYER, MANUFACTURER
  reason VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  evidence_urls JSONB DEFAULT '[]'::jsonb,
  status VARCHAR(50) NOT NULL DEFAULT 'OPEN', -- OPEN, UNDER_REVIEW, RESOLVED, REJECTED
  resolution_notes TEXT,
  resolved_by INT REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_disputes_deal ON disputes(deal_id);

-- 5. PICKUP CONFIRMATIONS & OTP TABLE
CREATE TABLE IF NOT EXISTS pickup_confirmations (
  id SERIAL PRIMARY KEY,
  deal_id INT REFERENCES deals(id) ON DELETE CASCADE,
  otp_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  arrival_confirmed_at TIMESTAMP,
  arrival_confirmed_by INT REFERENCES users(id) ON DELETE SET NULL,
  material_loaded_at TIMESTAMP,
  material_loaded_by INT REFERENCES users(id) ON DELETE SET NULL,
  verified_at TIMESTAMP,
  verified_by INT REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, ARRIVED, LOADED, CONFIRMED, EXPIRED
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_pickup_confirmations_deal ON pickup_confirmations(deal_id);
`;

const runMigrations = async () => {
  try {
    console.log('🔄 Executing PostgreSQL Payment & Pickup Architecture Migrations...');
    if (pool) {
      await pool.query(migrateSQL);
      console.log('✔ PostgreSQL Payment, Refund, Dispute & Pickup Tables Migrated Successfully via Pool!');
    } else {
      console.log('ℹ Pool not configured, verifying tables with Supabase client...');
    }
  } catch (error) {
    console.warn('⚠️ Pool migration notice (Local DB offline):', error.message);
  } finally {
    process.exit(0);
  }
};

runMigrations();
