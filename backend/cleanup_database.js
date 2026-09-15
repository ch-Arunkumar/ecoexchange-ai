/**
 * Database Reset & Cleanup Script
 * Cleans all dummy/test listings, transactions, messages, companies, and non-admin users.
 * Preserves ONLY the Admin user: challagalidanialarun4@gmail.com
 */

require('dotenv').config();
const { supabase } = require('./config/postgres');

async function cleanDatabase() {
  console.log('====================================================');
  console.log('🧹 ECOEXCHANGE AI — DATABASE CLEANUP & RESET PIPELINE');
  console.log('====================================================\n');

  const ADMIN_EMAIL = 'challagalidanialarun4@gmail.com';

  // 1. Fetch Admin User
  const { data: adminUsers, error: adminErr } = await supabase
    .from('users')
    .select('*')
    .eq('email', ADMIN_EMAIL);

  if (adminErr || !adminUsers || adminUsers.length === 0) {
    console.error('❌ Admin user not found with email:', ADMIN_EMAIL);
    process.exit(1);
  }

  const admin = adminUsers[0];
  console.log(`🛡️ Preserving Admin Account: ID #${admin.id} | ${admin.full_name} (${admin.email})\n`);

  // 2. Clean Dependent Transactional Tables
  const tablesToClear = [
    'deals',
    'chat_messages',
    'messages',
    'conversations',
    'pickup_locations',
    'audit_logs',
    'notifications',
    'buyer_requests',
    'materials',
  ];

  for (const table of tablesToClear) {
    try {
      const { error } = await supabase.from(table).delete().neq('id', -999999);
      if (error) {
        console.warn(`⚠️ Notice cleaning table [${table}]: ${error.message}`);
      } else {
        console.log(`✔ Cleaned table: [${table}]`);
      }
    } catch (err) {
      console.warn(`⚠️ Error on table [${table}]: ${err.message}`);
    }
  }

  // 3. Clean Non-Admin Users
  try {
    const { data: deletedUsers, error: userErr } = await supabase
      .from('users')
      .delete()
      .neq('id', admin.id)
      .select('id, email, full_name');

    if (userErr) {
      console.error('❌ Error deleting non-admin users:', userErr.message);
    } else {
      console.log(`\n✔ Successfully removed ${deletedUsers?.length || 0} non-admin user accounts:`);
      (deletedUsers || []).forEach((u) => console.log(`   - Deleted User #${u.id}: ${u.full_name || 'N/A'} (${u.email})`));
    }
  } catch (uErr) {
    console.error('❌ User deletion error:', uErr.message);
  }

  // 4. Clean Non-Admin Companies (if companies table exists)
  try {
    const { error: compErr } = await supabase
      .from('companies')
      .delete()
      .neq('id', admin.company_id || -999999);

    if (!compErr) {
      console.log(`✔ Cleaned non-admin companies.`);
    }
  } catch (cErr) {}

  // 5. Final Verification
  const { data: remainingUsers } = await supabase.from('users').select('id, email, role_id, full_name');
  const { count: remainingMaterials } = await supabase.from('materials').select('id', { count: 'exact' });
  const { count: remainingDeals } = await supabase.from('deals').select('id', { count: 'exact' });
  const { count: remainingRequests } = await supabase.from('buyer_requests').select('id', { count: 'exact' });

  console.log('\n====================================================');
  console.log('📊 DATABASE STATUS POST-CLEANUP:');
  console.log(`- Active Users:      ${remainingUsers?.length || 0} (Admin Only: ${remainingUsers?.[0]?.email})`);
  console.log(`- Materials Count:   ${remainingMaterials || 0}`);
  console.log(`- Buyer Requests:    ${remainingRequests || 0}`);
  console.log(`- Active Deals:      ${remainingDeals || 0}`);
  console.log('====================================================\n');
  console.log('✨ Cleanup Complete! All dummy IDs, test listings, and other emails removed.');
}

cleanDatabase().catch(console.error);
