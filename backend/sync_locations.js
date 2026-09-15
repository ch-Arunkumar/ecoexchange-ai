const { supabase } = require('./config/postgres');

async function updateLocations() {
  if (!supabase) return;
  const { data: mats, error } = await supabase.from('materials').select('id, latitude, longitude, location_address');
  if (error || !mats) {
    console.error('Error fetching materials:', error);
    return;
  }

  for (const m of mats) {
    if (m.latitude && m.longitude && (!m.location_address || m.location_address === 'Main Industrial Zone' || m.location_address === 'Hyderabad' || m.location_address.length < 15)) {
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${m.latitude}&lon=${m.longitude}&format=json`;
        const res = await fetch(url, {
          headers: { 'User-Agent': 'EcoExchange-App/1.0' }
        });
        const data = await res.json();
        if (data && data.display_name) {
          console.log(`Updating material ${m.id} address to: ${data.display_name}`);
          await supabase.from('materials').update({ location_address: data.display_name }).eq('id', m.id);
        }
      } catch (err) {
        console.error('Geo error for material', m.id, err.message);
      }
    }
  }

  console.log('Location sync complete.');
  process.exit(0);
}

updateLocations();
