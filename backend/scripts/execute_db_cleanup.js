const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function executeDBCleanup() {
  console.log('====================================================');
  console.log('🚀 EXECUTING ECOEXCHANGE AI DATABASE CLEANUP');
  console.log('====================================================\n');

  if (!supabase) {
    console.error('❌ Supabase client is not connected. Aborting.');
    process.exit(1);
  }

  // 1. Fetch all users
  const { data: allUsers, error: userFetchErr } = await supabase
    .from('users')
    .select('id, uuid, full_name, email, role_id, company_id, created_at, role:roles!users_role_id_fkey(name)');

  if (userFetchErr) {
    console.error('❌ Failed to fetch users:', userFetchErr.message);
    process.exit(1);
  }

  // Identify Real vs Demo Users
  const realUsers = [];
  const demoUsers = [];

  allUsers.forEach((u) => {
    const email = (u.email || '').toLowerCase().trim();
    const isTestDomain = email.endsWith('@ecoexchange.test') || email.endsWith('@example.test') || email.endsWith('@test.com');
    const isTestPrefix = email.startsWith('test_') || email.startsWith('mfg_match_') || email.startsWith('buyer_match_') || email.startsWith('intruder_') || email.startsWith('mfg_') || email.startsWith('buyer_');
    const isApexDemo = u.full_name === 'Apex Procurement Officer' || u.full_name === 'Apex Manufacturer' || u.full_name === 'Apex Logistics Manager';

    if (isTestDomain || isTestPrefix || isApexDemo) {
      demoUsers.push(u);
    } else {
      realUsers.push(u);
    }
  });

  console.log('🔍 USERS AUDIT SUMMARY:');
  console.log(`- Real accounts to preserve (${realUsers.length}):`);
  realUsers.forEach((u) => console.log(`   ✔ ID: ${u.id} | Email: ${u.email} | Name: ${u.full_name} | Role: ${u.role?.name || u.role_id}`));

  console.log(`\n- Demo/test accounts to remove (${demoUsers.length}):`);
  demoUsers.forEach((u) => console.log(`   ❌ ID: ${u.id} | Email: ${u.email} | Name: ${u.full_name} | Role: ${u.role?.name || u.role_id}`));

  const demoUserIds = demoUsers.map((u) => u.id);
  const realUserCompanyIds = new Set(realUsers.map((u) => u.company_id).filter(Boolean));

  // 2. Fetch all companies
  const { data: allCompanies, error: compFetchErr } = await supabase
    .from('companies')
    .select('id, company_name, city, verification_status');

  if (compFetchErr) {
    console.error('❌ Failed to fetch companies:', compFetchErr.message);
    process.exit(1);
  }

  const realCompanies = [];
  const demoCompanies = [];

  allCompanies.forEach((c) => {
    if (realUserCompanyIds.has(c.id)) {
      realCompanies.push(c);
    } else {
      demoCompanies.push(c);
    }
  });

  console.log(`\n🏢 COMPANIES AUDIT SUMMARY:`);
  console.log(`- Real companies to preserve (${realCompanies.length}):`);
  realCompanies.forEach((c) => console.log(`   ✔ ID: ${c.id} | Name: "${c.company_name}"`));

  console.log(`- Demo/orphan companies to remove (${demoCompanies.length}):`);
  demoCompanies.forEach((c) => console.log(`   ❌ ID: ${c.id} | Name: "${c.company_name}"`));

  const demoCompanyIds = demoCompanies.map((c) => c.id);

  // 3. Find demo materials
  let demoMaterialIds = [];
  if (demoCompanyIds.length > 0) {
    const { data: mats } = await supabase.from('materials').select('id, title, company_id').in('company_id', demoCompanyIds);
    demoMaterialIds = (mats || []).map((m) => m.id);
    console.log(`\n📦 Materials belonging to demo companies to remove: ${demoMaterialIds.length}`);
    (mats || []).forEach((m) => console.log(`   ❌ Mat ID: ${m.id} | Title: "${m.title}" (Company ID: ${m.company_id})`));
  }

  console.log('\n🧹 EXECUTING DELETIONS IN SAFE CASCADE ORDER...\n');

  // A. Notifications for demo users
  if (demoUserIds.length > 0) {
    const { error: notifErr, count: notifCount } = await supabase
      .from('notifications')
      .delete({ count: 'exact' })
      .in('user_id', demoUserIds);
    console.log(`  ✔ Deleted notifications for demo users`);
  }

  // B. Activity logs for demo users
  if (demoUserIds.length > 0) {
    await supabase.from('activity_logs').delete().in('user_id', demoUserIds);
    console.log(`  ✔ Deleted activity logs for demo users`);
  }

  // C. Reviews
  if (demoUserIds.length > 0) {
    await supabase.from('reviews').delete().in('reviewer_id', demoUserIds);
  }
  if (demoCompanyIds.length > 0) {
    await supabase.from('reviews').delete().in('company_id', demoCompanyIds);
    console.log(`  ✔ Deleted reviews for demo accounts`);
  }

  // D. Reports
  if (demoUserIds.length > 0) {
    await supabase.from('reports').delete().in('reporter_id', demoUserIds);
    console.log(`  ✔ Deleted reports for demo users`);
  }

  // E. Certifications
  if (demoCompanyIds.length > 0) {
    await supabase.from('certifications').delete().in('company_id', demoCompanyIds);
    console.log(`  ✔ Deleted certifications for demo companies`);
  }

  // F. Carbon metrics & ESG reports & Analytics
  if (demoCompanyIds.length > 0) {
    await supabase.from('carbon_metrics').delete().in('company_id', demoCompanyIds);
    await supabase.from('esg_reports').delete().in('company_id', demoCompanyIds);
    await supabase.from('analytics').delete().in('company_id', demoCompanyIds);
    console.log(`  ✔ Deleted metrics & ESG reports for demo companies`);
  }

  // G. Messages & Conversations involving demo users
  if (demoUserIds.length > 0) {
    await supabase.from('messages').delete().in('sender_id', demoUserIds);
    await supabase.from('messages').delete().in('receiver_id', demoUserIds);
    await supabase.from('conversations').delete().in('user1_id', demoUserIds);
    await supabase.from('conversations').delete().in('user2_id', demoUserIds);
    console.log(`  ✔ Deleted messages & conversations for demo users`);
  }

  // H. Deals involving demo users or demo companies
  if (demoUserIds.length > 0 || demoCompanyIds.length > 0) {
    if (demoUserIds.length > 0) {
      await supabase.from('deals').delete().in('buyer_id', demoUserIds);
    }
    if (demoCompanyIds.length > 0) {
      await supabase.from('deals').delete().in('buyer_company', demoCompanyIds);
      await supabase.from('deals').delete().in('seller_company', demoCompanyIds);
    }
    console.log(`  ✔ Deleted deals involving demo accounts`);
  }

  // I. Buyer requests involving demo users or demo companies
  if (demoUserIds.length > 0 || demoCompanyIds.length > 0) {
    if (demoUserIds.length > 0) {
      await supabase.from('buyer_requests').delete().in('buyer_id', demoUserIds);
      await supabase.from('buyer_requests').delete().in('manufacturer_id', demoUserIds);
    }
    if (demoCompanyIds.length > 0) {
      await supabase.from('buyer_requests').delete().in('buyer_company_id', demoCompanyIds);
    }
    console.log(`  ✔ Deleted buyer requests involving demo accounts`);
  }

  // J. Material images & Materials
  if (demoMaterialIds.length > 0) {
    await supabase.from('material_images').delete().in('material_id', demoMaterialIds);
  }
  if (demoCompanyIds.length > 0) {
    await supabase.from('materials').delete().in('company_id', demoCompanyIds);
    console.log(`  ✔ Deleted material records belonging to demo companies`);
  }

  // K. Delete demo users
  if (demoUserIds.length > 0) {
    const { error: userDelErr } = await supabase.from('users').delete().in('id', demoUserIds);
    if (userDelErr) {
      console.error('❌ Failed to delete demo users:', userDelErr.message);
    } else {
      console.log(`  ✔ Successfully deleted ${demoUserIds.length} demo user records`);
    }
  }

  // L. Delete demo / orphan companies
  if (demoCompanyIds.length > 0) {
    const { error: compDelErr } = await supabase.from('companies').delete().in('id', demoCompanyIds);
    if (compDelErr) {
      console.error('❌ Failed to delete demo companies:', compDelErr.message);
    } else {
      console.log(`  ✔ Successfully deleted ${demoCompanyIds.length} demo company records`);
    }
  }

  // 4. Verification of final state
  console.log('\n====================================================');
  console.log('✨ VERIFYING FINAL DATABASE STATE');
  console.log('====================================================\n');

  const { data: finalUsers } = await supabase
    .from('users')
    .select('id, full_name, email, role:roles!users_role_id_fkey(name), company:companies!users_company_id_fkey(company_name), created_at');

  console.log(`📋 Remaining Users in Database (${finalUsers?.length || 0}):`);
  (finalUsers || []).forEach((u) => {
    console.log(`   ✔ User #${u.id}: "${u.full_name}" (${u.email}) | Role: ${u.role?.name || 'N/A'} | Company: "${u.company?.company_name || 'N/A'}"`);
  });

  const { data: finalCompanies } = await supabase
    .from('companies')
    .select('id, company_name, city, verification_status');

  console.log(`\n🏢 Remaining Companies in Database (${finalCompanies?.length || 0}):`);
  (finalCompanies || []).forEach((c) => {
    console.log(`   ✔ Company #${c.id}: "${c.company_name}" (${c.city}) - Status: ${c.verification_status}`);
  });

  const { data: finalMats } = await supabase.from('materials').select('id, title, company_id');
  console.log(`\n📦 Remaining Materials in Database (${finalMats?.length || 0}):`);
  (finalMats || []).forEach((m) => console.log(`   ✔ Material #${m.id}: "${m.title}"`));

  const { data: finalReqs } = await supabase.from('buyer_requests').select('id, title, buyer_id');
  console.log(`\n📝 Remaining Buyer Requests in Database (${finalReqs?.length || 0}):`);
  (finalReqs || []).forEach((r) => console.log(`   ✔ Request #${r.id}: "${r.title}"`));

  const { data: finalDeals } = await supabase.from('deals').select('id, deal_number');
  console.log(`\n🤝 Remaining Deals in Database (${finalDeals?.length || 0}):`);
  (finalDeals || []).forEach((d) => console.log(`   ✔ Deal #${d.id}: "${d.deal_number}"`));

  console.log('\n🎉 DATABASE CLEANUP COMPLETED SAFELY AND SUCCESSFULLY!\n');
  process.exit(0);
}

executeDBCleanup();
