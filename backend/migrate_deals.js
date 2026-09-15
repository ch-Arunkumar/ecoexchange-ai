require('dotenv').config();
const { pool } = require('./config/postgres');

const migrateSQL = `
-- Drop and recreate deals table with full schema
DROP TABLE IF EXISTS deals CASCADE;

CREATE TABLE deals (
  id SERIAL PRIMARY KEY,
  deal_number VARCHAR(50) UNIQUE NOT NULL,
  buyer_id INT REFERENCES users(id) ON DELETE CASCADE,
  buyer_company INT REFERENCES companies(id) ON DELETE CASCADE,
  seller_company INT REFERENCES companies(id) ON DELETE CASCADE,
  material_id INT REFERENCES materials(id) ON DELETE CASCADE,
  buyer_request_id INT REFERENCES buyer_requests(id) ON DELETE SET NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  subtotal NUMERIC(14, 2) NOT NULL,
  gst_tax NUMERIC(14, 2) NOT NULL,
  total_amount NUMERIC(14, 2) NOT NULL,
  deal_status VARCHAR(50) DEFAULT 'Confirmed',
  shipment_status VARCHAR(50) DEFAULT 'Awaiting Pickup',
  payment_status VARCHAR(50) DEFAULT 'Pending',
  carbon_saved NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP
);

CREATE INDEX idx_deals_buyer ON deals(buyer_id);
CREATE INDEX idx_deals_buyer_company ON deals(buyer_company);
CREATE INDEX idx_deals_seller_company ON deals(seller_company);
CREATE INDEX idx_deals_status ON deals(deal_status);
`;

const runMigrations = async () => {
  try {
    console.log('🔄 Executing PostgreSQL Deals Table Migration...');
    await pool.query(migrateSQL);
    console.log('✔ PostgreSQL Deals Table Migrated Successfully!');
  } catch (error) {
    console.warn('⚠️ Migration Notice (Local DB offline):', error.message);
  } finally {
    process.exit(0);
  }
};

runMigrations();
