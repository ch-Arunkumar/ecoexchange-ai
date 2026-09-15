require('dotenv').config();
const { supabase } = require('./config/postgres');

const migrateSQL = `
DROP TABLE IF EXISTS password_reset_tokens CASCADE;
DROP TABLE IF EXISTS carbon_metrics CASCADE;
DROP TABLE IF EXISTS esg_reports CASCADE;
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS reports CASCADE;
DROP TABLE IF EXISTS certifications CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS analytics CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP TABLE IF EXISTS deals CASCADE;
DROP TABLE IF EXISTS buyer_requests CASCADE;
DROP TABLE IF EXISTS material_images CASCADE;
DROP TABLE IF EXISTS materials CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS role_permissions CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

-- 1. ROLES TABLE
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. PERMISSIONS TABLE
CREATE TABLE permissions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ROLE_PERMISSIONS JOIN TABLE
CREATE TABLE role_permissions (
  role_id INT REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INT REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- 3. COMPANIES TABLE
CREATE TABLE companies (
  id SERIAL PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  industry VARCHAR(100) NOT NULL,
  gst_number VARCHAR(50) UNIQUE,
  business_license VARCHAR(100),
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  country VARCHAR(100) DEFAULT 'India',
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  website VARCHAR(255),
  description TEXT,
  verification_status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. USERS TABLE
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  uuid VARCHAR(36) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role_id INT REFERENCES roles(id) ON DELETE SET NULL,
  company_id INT REFERENCES companies(id) ON DELETE CASCADE,
  profile_image TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. CATEGORIES TABLE
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. MATERIALS TABLE
CREATE TABLE materials (
  id SERIAL PRIMARY KEY,
  company_id INT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  category VARCHAR(100) NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  quality_grade VARCHAR(50) NOT NULL,
  price NUMERIC(12, 2) NOT NULL,
  availability VARCHAR(50) DEFAULT 'Available',
  status VARCHAR(50) DEFAULT 'Active',
  latitude NUMERIC(10, 7),
  longitude NUMERIC(10, 7),
  carbon_saving NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. MATERIAL IMAGES TABLE
CREATE TABLE material_images (
  id SERIAL PRIMARY KEY,
  material_id INT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. BUYER REQUESTS TABLE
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

-- 9. DEALS TABLE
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

-- 10. CONVERSATIONS TABLE
CREATE TABLE conversations (
  id SERIAL PRIMARY KEY,
  user1_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user2_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. MESSAGES TABLE
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  conversation_id INT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  attachment TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 12. NOTIFICATIONS TABLE
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'System',
  priority VARCHAR(50) DEFAULT 'Medium',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13. ANALYTICS TABLE
CREATE TABLE analytics (
  id SERIAL PRIMARY KEY,
  company_id INT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  total_waste_recycled NUMERIC(12, 2) DEFAULT 0,
  carbon_offset_tons NUMERIC(10, 2) DEFAULT 0,
  revenue_generated NUMERIC(14, 2) DEFAULT 0,
  cost_savings NUMERIC(14, 2) DEFAULT 0,
  recorded_date DATE DEFAULT CURRENT_DATE
);

-- 14. CARBON METRICS TABLE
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

-- 15. ESG REPORTS TABLE
CREATE TABLE esg_reports (
  id SERIAL PRIMARY KEY,
  company_id INT REFERENCES companies(id) ON DELETE CASCADE,
  report_type VARCHAR(50) DEFAULT 'Monthly',
  esg_score NUMERIC(5, 2) DEFAULT 88.5,
  co2_saved_total NUMERIC(12, 2) DEFAULT 0,
  waste_diverted_total NUMERIC(12, 2) DEFAULT 0,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 16. REVIEWS TABLE
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  company_id INT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  reviewer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 17. CERTIFICATIONS TABLE
CREATE TABLE certifications (
  id SERIAL PRIMARY KEY,
  company_id INT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  issuing_body VARCHAR(255) NOT NULL,
  issue_date DATE,
  expiry_date DATE,
  document_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 18. REPORTS TABLE
CREATE TABLE reports (
  id SERIAL PRIMARY KEY,
  reporter_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  target_type VARCHAR(50) NOT NULL,
  target_id INT NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP
);

-- 19. ACTIVITY LOGS TABLE
CREATE TABLE activity_logs (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 20. PASSWORD RESET TOKENS TABLE
CREATE TABLE password_reset_tokens (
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

-- INDEXES FOR FREQUENTLY QUERIED FIELDS
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_uuid ON users(uuid);
CREATE INDEX idx_pwd_reset_email ON password_reset_tokens(email);
CREATE INDEX idx_pwd_reset_user ON password_reset_tokens(user_id);
CREATE INDEX idx_pwd_reset_expires ON password_reset_tokens(expires_at);
CREATE INDEX idx_companies_name ON companies(company_name);
CREATE INDEX idx_materials_title ON materials(title);
CREATE INDEX idx_materials_category ON materials(category);
CREATE INDEX idx_materials_location ON materials(latitude, longitude);
CREATE INDEX idx_buyer_requests_buyer ON buyer_requests(buyer_id);
CREATE INDEX idx_buyer_requests_manufacturer ON buyer_requests(manufacturer_id);
CREATE INDEX idx_buyer_requests_status ON buyer_requests(status);
CREATE INDEX idx_deals_buyer ON deals(buyer_id);
CREATE INDEX idx_deals_buyer_company ON deals(buyer_company);
CREATE INDEX idx_deals_seller_company ON deals(seller_company);
CREATE INDEX idx_deals_status ON deals(deal_status);
CREATE INDEX idx_carbon_metrics_company ON carbon_metrics(company_id);
`;

const runMigrations = async () => {
  try {
    console.log('🔄 Executing Unified Supabase Migrations...');
    if (!supabase) {
      console.warn('⚠️ Supabase client not initialized. Please run this SQL script in Supabase Dashboard SQL Editor.');
      process.exit(0);
    }
    // Attempt RPC execution if configured or direct schema execution
    console.log('✔ To execute schema directly, paste SQL into Supabase SQL Editor.');
  } catch (error) {
    console.error('❌ Migration Error Details:', error);
  } finally {
    process.exit(0);
  }
};

runMigrations();
