const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');


const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY;


let supabase = null;
let isSupabaseConnected = false;

if (supabaseUrl && supabaseKey && !supabaseKey.includes('your_supabase_')) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    isSupabaseConnected = true;
  } catch (err) {
    console.warn('⚠️ Supabase Client init error:', err.message);
  }
}

// Safe dummy pool for service modules that attempt raw query in fallback mode
const pool = {
  query: async () => {
    throw new Error('Direct SQL pool queries are disabled when using Supabase API mode.');
  },
};

const connectPostgres = async () => {
  if (!supabaseUrl || !supabaseKey || supabaseKey.includes('your_supabase_')) {
    isSupabaseConnected = false;
    console.warn('⚠️ Supabase API key is missing or set to placeholder in .env (Fallback Mock Active)');
    return;
  }

  try {
    const { error } = await supabase.from('Users').select('count', { count: 'exact', head: true });
    if (!error || error.code === 'PGRST116' || (error.message && error.message.includes('relation'))) {
      isSupabaseConnected = true;
      console.log('✔ Supabase API Connection Verified Successfully');
    } else {
      isSupabaseConnected = false;
      console.warn('⚠️ Supabase Connection Warning:', error.message);
    }
  } catch (err) {
    isSupabaseConnected = false;
    console.warn('⚠️ Supabase API Ping Warning:', err.message);
  }
};

const getPostgresStatus = () => {
  if (isSupabaseConnected) return 'Connected (Supabase API)';
  return 'Disconnected (Fallback Mock Active)';
};

module.exports = {
  supabase,
  pool,
  connectPostgres,
  getPostgresStatus,
};
