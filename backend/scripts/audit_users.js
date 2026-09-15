const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function auditUsers() {
  if (!supabase) {
    console.error('Database disconnected');
    process.exit(1);
  }

  const { data: users, error } = await supabase
    .from('users')
    .select('id, full_name, email, role:roles!users_role_id_fkey(name), company:companies!users_company_id_fkey(company_name), created_at');

  if (error) {
    console.error('Error querying users:', error.message);
    process.exit(1);
  }

  console.log('📋 Current Database Users Audit:');
  console.log('--------------------------------');
  users.forEach((u) => {
    const isTest = u.email.endsWith('@ecoexchange.test');
    const classification = isTest ? 'DEMO / TEST (TO BE CLEANED)' : 'REAL / PRESERVE';
    console.log(`[${classification}] ID: ${u.id} | Email: ${u.email} | Name: ${u.full_name} | Role: ${u.role?.name || 'N/A'} | Company: ${u.company?.company_name || 'N/A'}`);
  });

  const { data: companies } = await supabase.from('companies').select('id, company_name, city, verification_status');
  console.log('\n📋 Current Database Companies Audit:');
  console.log('-----------------------------------');
  companies.forEach((c) => {
    console.log(`Company #${c.id}: "${c.company_name}" (${c.city}) - Status: ${c.verification_status}`);
  });

  process.exit(0);
}

auditUsers();
