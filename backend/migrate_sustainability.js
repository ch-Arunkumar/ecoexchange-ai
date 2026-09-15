require('dotenv').config();
const { pool } = require('./config/postgres');

const migrateSQL = `
-- Drop and create sustainability tables
DROP TABLE IF EXISTS carbon_metrics CASCADE;
DROP TABLE IF EXISTS esg_reports CASCADE;

CREATE TABLE carbon_metrics (
  id SERIAL PRIMARY KEY,
  deal_id INT REFERENCES deals(id) ON DELETE CASCADE,
  company_id INT REFERENCES companies(id) ON DELETE CASCADE,
  co2_saved_tons NUMERIC(10, 2) NOT NULL,
  landfill_diverted_tons NUMERIC(10, 2) NOT NULL,
  water_saved_liters NUMERIC(12, 2) NOT NULL,
  energy_saved_kwh NUMERIC(12, 2) NOT NULL,
  trees_equivalent INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE esg_reports (
  id SERIAL PRIMARY KEY,
  company_id INT REFERENCES companies(id) ON DELETE CASCADE,
  report_type VARCHAR(50) DEFAULT 'Monthly',
  esg_score NUMERIC(5, 2) DEFAULT 88.5,
  co2_saved_total NUMERIC(12, 2) DEFAULT 0,
  waste_diverted_total NUMERIC(12, 2) DEFAULT 0,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_carbon_metrics_company ON carbon_metrics(company_id);
`;

const runMigrations = async () => {
  try {
    console.log('🔄 Executing PostgreSQL Sustainability Tables Migration...');
    await pool.query(migrateSQL);
    console.log('✔ PostgreSQL Sustainability Tables Migrated Successfully!');
  } catch (error) {
    console.warn('⚠️ Migration Notice (Local DB offline):', error.message);
  } finally {
    process.exit(0);
  }
};

runMigrations();
