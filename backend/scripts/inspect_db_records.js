const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function inspectAll() {
  if (!supabase) {
    console.error('Supabase not connected');
    process.exit(1);
  }

  console.log('================ DATABASE AUDIT ================');

  // 1. Users
  const { data: users, error: uErr } = await supabase.from('users').select('id, full_name, email, role_id, company_id, created_at');
  console.log(`\n--- USERS (${users?.length || 0}) ---`);
  (users || []).forEach((u) => console.log(`User ID: ${u.id} | Email: ${u.email} | Name: ${u.full_name} | RoleID: ${u.role_id} | CompID: ${u.company_id}`));

  // 2. Companies
  const { data: companies, error: cErr } = await supabase.from('companies').select('id, company_name, city, verification_status');
  console.log(`\n--- COMPANIES (${companies?.length || 0}) ---`);
  (companies || []).forEach((c) => console.log(`Comp ID: ${c.id} | Name: ${c.company_name} | City: ${c.city} | Status: ${c.verification_status}`));

  // 3. Materials
  const { data: materials, error: mErr } = await supabase.from('materials').select('id, company_id, title, category, quantity, status');
  console.log(`\n--- MATERIALS (${materials?.length || 0}) ---`);
  (materials || []).forEach((m) => console.log(`Material ID: ${m.id} | CompID: ${m.company_id} | Title: ${m.title} | Cat: ${m.category} | Qty: ${m.quantity} | Status: ${m.status}`));

  // 4. Buyer Requests
  const { data: requests, error: rErr } = await supabase.from('buyer_requests').select('id, buyer_id, buyer_company_id, manufacturer_id, material_id, title, status');
  console.log(`\n--- BUYER REQUESTS (${requests?.length || 0}) ---`);
  (requests || []).forEach((r) => console.log(`Req ID: ${r.id} | BuyerID: ${r.buyer_id} | BuyerCompID: ${r.buyer_company_id} | MfgID: ${r.manufacturer_id} | Title: ${r.title} | Status: ${r.status}`));

  // 5. Deals
  const { data: deals, error: dErr } = await supabase.from('deals').select('id, deal_number, buyer_id, buyer_company, seller_company, material_id, deal_status');
  console.log(`\n--- DEALS (${deals?.length || 0}) ---`);
  (deals || []).forEach((d) => console.log(`Deal ID: ${d.id} | Num: ${d.deal_number} | BuyerID: ${d.buyer_id} | BuyerComp: ${d.buyer_company} | SellerComp: ${d.seller_company} | Status: ${d.deal_status}`));

  // 6. Conversations & Messages
  const { data: convos } = await supabase.from('conversations').select('id, user1_id, user2_id');
  console.log(`\n--- CONVERSATIONS (${convos?.length || 0}) ---`);
  (convos || []).forEach((c) => console.log(`Convo ID: ${c.id} | User1: ${c.user1_id} | User2: ${c.user2_id}`));

  const { data: msgs } = await supabase.from('messages').select('id, sender_id, receiver_id, message');
  console.log(`\n--- MESSAGES (${msgs?.length || 0}) ---`);
  (msgs || []).forEach((m) => console.log(`Msg ID: ${m.id} | Sender: ${m.sender_id} | Receiver: ${m.receiver_id} | Content: ${m.message?.substring(0, 30)}...`));

  // 7. Notifications
  const { data: notifs } = await supabase.from('notifications').select('id, user_id, title, is_read');
  console.log(`\n--- NOTIFICATIONS (${notifs?.length || 0}) ---`);
  (notifs || []).forEach((n) => console.log(`Notif ID: ${n.id} | UserID: ${n.user_id} | Title: ${n.title}`));

  // 8. Activity Logs
  const { data: logs } = await supabase.from('activity_logs').select('id, user_id, action');
  console.log(`\n--- ACTIVITY LOGS (${logs?.length || 0}) ---`);
  (logs || []).forEach((l) => console.log(`Log ID: ${l.id} | UserID: ${l.user_id} | Action: ${l.action}`));

  process.exit(0);
}

inspectAll();
