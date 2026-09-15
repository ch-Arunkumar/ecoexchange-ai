const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function cleanTestData() {
  console.log('🧹 Cleaning test data from PostgreSQL / Supabase database...');

  if (!supabase) {
    console.error('❌ Database not connected.');
    process.exit(1);
  }

  try {
    // 1. Delete dependent deals
    const { error: dealErr } = await supabase.from('deals').delete().neq('id', 0);
    if (dealErr) console.warn('Deals delete notice:', dealErr.message);
    else console.log('✔ Cleaned deals');

    // 2. Delete buyer requests
    const { error: reqErr } = await supabase.from('buyer_requests').delete().neq('id', 0);
    if (reqErr) console.warn('Requests delete notice:', reqErr.message);
    else console.log('✔ Cleaned buyer requests');

    // 3. Delete messages and conversations
    const { error: msgErr } = await supabase.from('messages').delete().neq('id', 0);
    if (msgErr) console.warn('Messages delete notice:', msgErr.message);
    else console.log('✔ Cleaned messages');

    const { error: convErr } = await supabase.from('conversations').delete().neq('id', 0);
    if (convErr) console.warn('Conversations delete notice:', convErr.message);
    else console.log('✔ Cleaned conversations');

    // 4. Delete notifications
    const { error: notifErr } = await supabase.from('notifications').delete().neq('id', 0);
    if (notifErr) console.warn('Notifications delete notice:', notifErr.message);
    else console.log('✔ Cleaned notifications');

    // 5. Delete materials
    const { error: matErr } = await supabase.from('materials').delete().neq('id', 0);
    if (matErr) console.warn('Materials delete notice:', matErr.message);
    else console.log('✔ Cleaned materials');

    // 6. Delete test users (keep normal admin / seed users)
    const { error: userErr } = await supabase.from('users').delete().like('email', '%@ecoexchange.test');
    if (userErr) console.warn('Test users delete notice:', userErr.message);
    else console.log('✔ Cleaned test user accounts');

    // 7. Delete test companies
    const { error: compErr } = await supabase.from('companies').delete().like('company_name', '%1786%');
    if (compErr) console.warn('Test companies delete notice:', compErr.message);
    else console.log('✔ Cleaned test companies');

    console.log('\n✨ Database test data cleanup completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Cleanup failed:', err.message);
    process.exit(1);
  }
}

cleanTestData();
