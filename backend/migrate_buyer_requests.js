require('dotenv').config();
const { pool } = require('./config/postgres');

const migrateSQL = `
-- Drop and recreate buyer_requests table to include full workflow fields
DROP TABLE IF EXISTS buyer_requests CASCADE;

CREATE TABLE buyer_requests (
  id SERIAL PRIMARY KEY,
  material_id INT REFERENCES materials(id) ON DELETE SET NULL,
  buyer_id INT REFERENCES users(id) ON DELETE CASCADE,
  buyer_company_id INT REFERENCES companies(id) ON DELETE CASCADE,
  manufacturer_id INT REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255),
  requested_quantity NUMERIC(12, 2) NOT NULL,
  offer_price NUMERIC(12, 2) NOT NULL,
  message TEXT,
  preferred_pickup_date DATE,
  counter_price NUMERIC(12, 2),
  counter_quantity NUMERIC(12, 2),
  response_message TEXT,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_buyer_requests_buyer ON buyer_requests(buyer_id);
CREATE INDEX idx_buyer_requests_manufacturer ON buyer_requests(manufacturer_id);
CREATE INDEX idx_buyer_requests_status ON buyer_requests(status);
`;

const runMigrations = async () => {
  try {
    console.log('🔄 Updating PostgreSQL Buyer Requests Table Schema...');
    await pool.query(migrateSQL);
    console.log('✔ PostgreSQL Buyer Requests Table Migrated Successfully!');
  } catch (error) {
    console.warn('⚠️ Migration Notice (Local DB offline):', error.message);
  } finally {
    process.exit(0);
  }
};

runMigrations();
