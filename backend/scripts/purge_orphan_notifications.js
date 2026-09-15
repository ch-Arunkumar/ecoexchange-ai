require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { supabase } = require('../config/postgres');

async function purgeOrphanAndFakeNotifications() {
  console.log('--- PURGING ORPHANED AND FAKE NOTIFICATIONS ---');
  if (!supabase) {
    console.error('Supabase client unavailable');
    process.exit(1);
  }

  // 1. Fetch genuine deals
  const { data: deals, error: dealErr } = await supabase.from('deals').select('id, deal_number, buyer_id, seller_company');
  if (dealErr) throw dealErr;

  const validDealIds = new Set((deals || []).map((d) => Number(d.id)));
  const validDealNumbers = new Set((deals || []).map((d) => String(d.deal_number)));

  console.log(`Found ${deals ? deals.length : 0} legitimate deals in database:`, deals);

  // 2. Fetch all notifications
  const { data: notifs, error: notifErr } = await supabase.from('notifications').select('*');
  if (notifErr) throw notifErr;

  console.log(`Total notifications in database: ${notifs.length}`);

  const toDelete = [];
  const seenSignatures = new Set();

  for (const n of notifs) {
    // Check duplicates
    const signature = `${n.user_id}::${n.title}::${n.description}`;
    if (seenSignatures.has(signature)) {
      console.log(`[DUPLICATE] ID #${n.id} matches existing signature -> flagging for deletion`);
      toDelete.push(n.id);
      continue;
    }
    seenSignatures.add(signature);

    // Check deal reference
    const match =
      (n.description && n.description.match(/Deal #([A-Za-z0-9\-_]+)/i)) ||
      (n.description && n.description.match(/DEAL-[A-Za-z0-9\-_]+/i)) ||
      (n.title && n.title.match(/Deal #([A-Za-z0-9\-_]+)/i));

    if (match) {
      const rawRef = match[1] || match[0];
      const isNum = !isNaN(Number(rawRef));
      const dealExists = (isNum && validDealIds.has(Number(rawRef))) || validDealNumbers.has(rawRef);

      if (!dealExists) {
        console.log(`[ORPHAN / FAKE] ID #${n.id} references non-existent Deal "${rawRef}" (User #${n.user_id}, Title: "${n.title}") -> flagging for deletion`);
        toDelete.push(n.id);
      }
    }
  }

  console.log(`\nFound ${toDelete.length} notifications to purge.`);

  if (toDelete.length > 0) {
    const { error: delErr } = await supabase.from('notifications').delete().in('id', toDelete);
    if (delErr) {
      console.error('Failed to delete notifications:', delErr.message);
    } else {
      console.log(`✅ Successfully deleted ${toDelete.length} orphan/fake/duplicate notifications from PostgreSQL!`);
    }
  }

  // Final count
  const { data: remaining } = await supabase.from('notifications').select('id, user_id, title, description, is_read');
  console.log(`\nRemaining verified notifications: ${remaining ? remaining.length : 0}`);
  if (remaining && remaining.length > 0) {
    console.log(remaining);
  }
}

purgeOrphanAndFakeNotifications()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
