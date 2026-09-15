const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function cleanSampleCompanies() {
  console.log('🧹 Cleaning sample/seed companies not referenced by legitimate users...');

  if (!supabase) {
    console.error('Database disconnected');
    process.exit(1);
  }

  // 1. Get all company IDs referenced by real users
  const { data: users } = await supabase.from('users').select('company_id');
  const referencedCompanyIds = new Set((users || []).map((u) => u.company_id).filter(Boolean));

  // 2. Query all companies
  const { data: companies } = await supabase.from('companies').select('id, company_name');
  
  let deletedCount = 0;
  for (const comp of companies || []) {
    if (!referencedCompanyIds.has(comp.id)) {
      const { error } = await supabase.from('companies').delete().eq('id', comp.id);
      if (!error) {
        console.log(`  ✔ Deleted sample/unlinked company #${comp.id}: "${comp.company_name}"`);
        deletedCount++;
      }
    }
  }

  console.log(`\n✨ Cleaned ${deletedCount} sample/unlinked companies.`);
  process.exit(0);
}

cleanSampleCompanies();
