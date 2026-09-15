const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { supabase } = require('./config/postgres');

async function checkMaterialsSchema() {
  if (!supabase) {
    console.error('Supabase not connected');
    return;
  }

  const { data, error } = await supabase.from('materials').select('*').limit(1);
  if (error) {
    console.error('Error fetching materials:', error.message);
  } else {
    console.log('Materials columns found in DB:', Object.keys(data[0] || {}));
  }

  const { data: userData } = await supabase.from('users').select('*').limit(1);
  console.log('Users columns:', Object.keys(userData?.[0] || {}));

  const { data: compData } = await supabase.from('companies').select('*').limit(1);
  console.log('Companies columns:', Object.keys(compData?.[0] || {}));

  const { data: dealData } = await supabase.from('deals').select('*').limit(1);
  console.log('Deals columns:', Object.keys(dealData?.[0] || {}));

  process.exit(0);
}

checkMaterialsSchema();

