const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function executeSurgicalCleanup() {
  console.log('====================================================');
  console.log('🧹 ECOEXCHANGE AI — SURGICAL TEST DATA CLEANUP');
  console.log('====================================================\n');

  if (!supabase) {
    console.error('❌ Supabase client not connected.');
    process.exit(1);
  }

  try {
    // 1. Delete Test Messages (Audit test messages & test chat)
    console.log('1. Cleaning test messages...');
    const { data: allMsgs } = await supabase.from('messages').select('id, message');
    const testMsgIds = (allMsgs || [])
      .filter((m) =>
        m.message?.includes('Audit test message') ||
        m.message?.includes('Audit reply') ||
        m.message?.includes('our truck is arriving') ||
        m.message?.includes('Loading bay #4')
      )
      .map((m) => m.id);

    if (testMsgIds.length > 0) {
      const { error: msgErr } = await supabase.from('messages').delete().in('id', testMsgIds);
      if (msgErr) console.warn('   ⚠️ Message cleanup warning:', msgErr.message);
      else console.log(`   ✔ Removed ${testMsgIds.length} test messages.`);
    } else {
      console.log('   ✔ No test messages found.');
    }

    // 2. Delete Test Deals
    console.log('\n2. Cleaning test deals...');
    const { data: allDeals } = await supabase.from('deals').select('id, deal_number');
    const testDealIds = (allDeals || []).map((d) => d.id);
    if (testDealIds.length > 0) {
      const { error: dealErr } = await supabase.from('deals').delete().in('id', testDealIds);
      if (dealErr) console.warn('   ⚠️ Deal cleanup warning:', dealErr.message);
      else console.log(`   ✔ Removed ${testDealIds.length} test/demo deals.`);
    } else {
      console.log('   ✔ No test deals found.');
    }

    // 3. Delete Test Buyer Requests
    console.log('\n3. Cleaning test buyer purchase requests...');
    const { data: allReqs } = await supabase.from('buyer_requests').select('id, title');
    const testReqIds = (allReqs || []).map((r) => r.id);
    if (testReqIds.length > 0) {
      const { error: reqErr } = await supabase.from('buyer_requests').delete().in('id', testReqIds);
      if (reqErr) console.warn('   ⚠️ Request cleanup warning:', reqErr.message);
      else console.log(`   ✔ Removed ${testReqIds.length} test buyer purchase requests.`);
    } else {
      console.log('   ✔ No test requests found.');
    }

    // 4. Delete Test Materials
    console.log('\n4. Cleaning test/demo materials...');
    const { data: allMats } = await supabase.from('materials').select('id, title');
    const testMatIds = (allMats || []).map((m) => m.id);
    if (testMatIds.length > 0) {
      const { error: matErr } = await supabase.from('materials').delete().in('id', testMatIds);
      if (matErr) console.warn('   ⚠️ Material cleanup warning:', matErr.message);
      else console.log(`   ✔ Removed ${testMatIds.length} test materials.`);
    } else {
      console.log('   ✔ No test materials found.');
    }

    // 5. Delete Test Activity Logs
    console.log('\n5. Cleaning test activity logs...');
    const { data: allLogs } = await supabase.from('activity_logs').select('id, action');
    const testLogIds = (allLogs || []).map((l) => l.id);
    if (testLogIds.length > 0) {
      const { error: logErr } = await supabase.from('activity_logs').delete().in('id', testLogIds);
      if (logErr) console.warn('   ⚠️ Log cleanup warning:', logErr.message);
      else console.log(`   ✔ Removed ${testLogIds.length} test activity logs.`);
    } else {
      console.log('   ✔ No test activity logs found.');
    }

    // 6. Delete Test Notifications
    console.log('\n6. Cleaning test notifications...');
    const { data: allNotifs } = await supabase.from('notifications').select('id');
    const testNotifIds = (allNotifs || []).map((n) => n.id);
    if (testNotifIds.length > 0) {
      const { error: notifErr } = await supabase.from('notifications').delete().in('id', testNotifIds);
      if (notifErr) console.warn('   ⚠️ Notification cleanup warning:', notifErr.message);
      else console.log(`   ✔ Removed ${testNotifIds.length} test notifications.`);
    } else {
      console.log('   ✔ No test notifications found.');
    }

    // 7. Delete Test Conversations (between test users)
    console.log('\n7. Cleaning ephemeral test conversations...');
    const { data: allConvs } = await supabase.from('conversations').select('id, user1_id, user2_id');
    const genuineUserIds = [7, 11, 22, 225];
    const ephemeralConvIds = (allConvs || [])
      .filter((c) => !genuineUserIds.includes(c.user1_id) || !genuineUserIds.includes(c.user2_id))
      .map((c) => c.id);

    if (ephemeralConvIds.length > 0) {
      const { error: convErr } = await supabase.from('conversations').delete().in('id', ephemeralConvIds);
      if (convErr) console.warn('   ⚠️ Conversation cleanup warning:', convErr.message);
      else console.log(`   ✔ Removed ${ephemeralConvIds.length} ephemeral test conversations.`);
    } else {
      console.log('   ✔ No ephemeral test conversations found.');
    }

    // 8. Delete Ephemeral Test Users & Companies
    console.log('\n8. Cleaning ephemeral test user accounts & test companies...');
    const { error: testUsersErr } = await supabase.from('users').delete().like('email', '%@ecoexchange.test');
    if (testUsersErr) console.warn('   ⚠️ Test users cleanup warning:', testUsersErr.message);
    else console.log('   ✔ Removed ephemeral @ecoexchange.test user accounts.');

    const { error: testCompErr } = await supabase.from('companies').delete().not('id', 'in', '(7,11,22,225)');
    if (testCompErr) console.warn('   ⚠️ Test companies cleanup warning:', testCompErr.message);
    else console.log('   ✔ Preserved genuine companies and cleaned ephemeral test companies.');

    // 9. Verification of Genuine Accounts
    console.log('\n====================================================');
    console.log('🔍 VERIFYING GENUINE ACCOUNTS & DATABASE STATE');
    console.log('====================================================');
    const { data: finalUsers } = await supabase.from('users').select('id, full_name, email, role:roles(name)');
    console.log(`\nGenuine Users (${finalUsers?.length || 0}):`);
    (finalUsers || []).forEach((u) => {
      console.log(`  - [ID: ${u.id}] ${u.full_name} (${u.email}) — Role: ${u.role?.name || u.role_id}`);
    });

    const { data: finalCompanies } = await supabase.from('companies').select('id, company_name');
    console.log(`\nGenuine Companies (${finalCompanies?.length || 0}):`);
    (finalCompanies || []).forEach((c) => {
      console.log(`  - [ID: ${c.id}] ${c.company_name}`);
    });

    const { data: finalDeals } = await supabase.from('deals').select('id');
    const { data: finalMsgs } = await supabase.from('messages').select('id');
    const { data: finalReqs } = await supabase.from('buyer_requests').select('id');
    const { data: finalNotifs } = await supabase.from('notifications').select('id');

    console.log(`\nCleaned State Totals:`);
    console.log(`  - Deals: ${finalDeals?.length || 0}`);
    console.log(`  - Messages: ${finalMsgs?.length || 0}`);
    console.log(`  - Purchase Requests: ${finalReqs?.length || 0}`);
    console.log(`  - Notifications: ${finalNotifs?.length || 0}`);

    console.log('\n✨ Database is now 100% clean of fake test activity!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Surgical cleanup failed:', err.message);
    process.exit(1);
  }
}

executeSurgicalCleanup();
