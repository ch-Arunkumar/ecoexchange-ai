const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function cleanDummyAccounts() {
  console.log('🧹 Cleaning dummy/temporary accounts (m1@t.com, b1@t.com, m9@t.com, b9@t.com, lollypop)...');

  if (!supabase) {
    console.error('Database disconnected');
    process.exit(1);
  }

  const dummyEmails = ['m1@t.com', 'b1@t.com', 'm9@t.com', 'b9@t.com', 'lollypop11001100@gmail.com'];
  
  // Find users
  const { data: dummyUsers } = await supabase.from('users').select('id, email, company_id').in('email', dummyEmails);
  
  if (dummyUsers && dummyUsers.length > 0) {
    const dummyUserIds = dummyUsers.map((u) => u.id);
    const dummyCompanyIds = dummyUsers.map((u) => u.company_id).filter(Boolean);

    // Delete related deals, buyer requests, materials, notifications, messages if any
    await supabase.from('deals').delete().in('buyer_id', dummyUserIds);
    await supabase.from('deals').delete().in('manufacturer_id', dummyUserIds);
    await supabase.from('buyer_requests').delete().in('buyer_id', dummyUserIds);
    await supabase.from('buyer_requests').delete().in('manufacturer_id', dummyUserIds);
    await supabase.from('materials').delete().in('company_id', dummyCompanyIds);
    await supabase.from('materials').delete().in('created_by', dummyUserIds);
    await supabase.from('notifications').delete().in('user_id', dummyUserIds);
    await supabase.from('messages').delete().in('sender_id', dummyUserIds);
    await supabase.from('messages').delete().in('receiver_id', dummyUserIds);
    await supabase.from('conversations').delete().in('participant_one_id', dummyUserIds);
    await supabase.from('conversations').delete().in('participant_two_id', dummyUserIds);

    // Delete users
    const { error: userErr } = await supabase.from('users').delete().in('id', dummyUserIds);
    if (userErr) console.warn('User delete notice:', userErr.message);
    else console.log(`✔ Deleted ${dummyUserIds.length} dummy user accounts:`, dummyEmails);

    // Delete companies
    if (dummyCompanyIds.length > 0) {
      const { error: compErr } = await supabase.from('companies').delete().in('id', dummyCompanyIds);
      if (compErr) console.warn('Company delete notice:', compErr.message);
      else console.log(`✔ Deleted ${dummyCompanyIds.length} dummy company records:`, dummyCompanyIds);
    }
  }

  // Audit remaining users
  const { data: remainingUsers } = await supabase.from('users').select('id, email, full_name, role:roles!users_role_id_fkey(name)');
  console.log('\n📋 Remaining Authenticated Accounts in Database:');
  console.log('----------------------------------------------');
  (remainingUsers || []).forEach((u) => {
    console.log(`User #${u.id}: "${u.full_name}" (${u.email}) - Role: ${u.role?.name}`);
  });

  process.exit(0);
}

cleanDummyAccounts();
