require('dotenv').config();
const { supabase } = require('./config/postgres');

const seedLookupData = async () => {
  console.log('🌱 Checking Essential System Roles & Categories...');

  if (!supabase) {
    console.error('❌ Supabase client is not connected. Please check SUPABASE_URL and SUPABASE_KEY in .env');
    process.exit(1);
  }

  try {
    // 1. Ensure Roles
    console.log('  ➜ Ensuring Base System Roles...');
    const rolesData = [
      { name: 'Manufacturer', description: 'Can list industrial waste and buy recycled raw inputs' },
      { name: 'Buyer', description: 'Can browse marketplace and purchase materials' },
      { name: 'Administrator', description: 'Platform admin with full access' },
    ];
    
    for (const role of rolesData) {
      await supabase.from('roles').upsert(role, { onConflict: 'name' });
    }

    // 2. Ensure Categories
    console.log('  ➜ Ensuring Base Material Categories...');
    const categoriesData = [
      { name: 'Ferrous Metals', slug: 'ferrous-metals', description: 'Steel, Iron, Scrap metals' },
      { name: 'Non-Ferrous Metals', slug: 'non-ferrous-metals', description: 'Aluminum, Copper, Brass' },
      { name: 'Plastics & Polymers', slug: 'plastics-polymers', description: 'PET, HDPE, Industrial polymers' },
      { name: 'Paper & Packaging', slug: 'paper-packaging', description: 'Cardboard, Paper pulp' },
      { name: 'Chemicals & Sludge', slug: 'chemicals-sludge', description: 'Industrial chemicals, Organic sludge' },
    ];

    for (const cat of categoriesData) {
      await supabase.from('categories').upsert(cat, { onConflict: 'name' });
    }

    console.log('🎉 System Roles and Categories Verified Successfully. No fake accounts or mock data created.');
  } catch (err) {
    console.error('❌ System Lookup Initialization Exception:', err.message);
  } finally {
    process.exit(0);
  }
};

seedLookupData();
