const { supabase } = require('../config/postgres');

/**
 * Controller to handle Facility Location for authenticated Buyer / Manufacturer organizations.
 * Ensures strict JWT-derived identity and validates coordinates.
 */
const getFacilityLocation = async (req, res) => {
  if (!supabase) {
    return res.status(500).json({ status: 'fail', message: 'Database disconnected' });
  }

  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized: Authentication required.' });
    }

    let companyId = req.user.company_id || req.user.companyId;
    if (!companyId) {
      const { data: userRow } = await supabase
        .from('users')
        .select('company_id')
        .eq('id', userId)
        .single();
      companyId = userRow?.company_id;
    }

    if (!companyId) {
      return res.status(200).json({
        status: 'success',
        data: null,
        message: 'Facility location not set',
      });
    }

    const { data: comp, error } = await supabase
      .from('companies')
      .select('id, company_name, address, city, state, country, latitude, longitude, updated_at')
      .eq('id', companyId)
      .single();

    if (error || !comp) {
      return res.status(200).json({
        status: 'success',
        data: null,
        message: 'Facility location not set',
      });
    }

    const hasLocation =
      comp.latitude !== null &&
      comp.longitude !== null &&
      !isNaN(Number(comp.latitude)) &&
      !isNaN(Number(comp.longitude));

    return res.status(200).json({
      status: 'success',
      data: hasLocation
        ? {
            companyId: comp.id,
            companyName: comp.company_name,
            address: comp.address || '',
            city: comp.city || '',
            state: comp.state || '',
            country: comp.country || 'India',
            lat: Number(comp.latitude),
            lng: Number(comp.longitude),
            latitude: Number(comp.latitude),
            longitude: Number(comp.longitude),
            updatedAt: comp.updated_at,
          }
        : null,
      message: hasLocation ? 'Facility location retrieved' : 'Facility location not set',
    });
  } catch (err) {
    console.error('getFacilityLocation error:', err);
    return res.status(500).json({ status: 'error', message: err.message || 'Server error' });
  }
};

const saveFacilityLocation = async (req, res) => {
  if (!supabase) {
    return res.status(500).json({ status: 'fail', message: 'Database disconnected' });
  }

  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized: Authentication required.' });
    }

    let companyId = req.user.company_id || req.user.companyId;
    if (!companyId) {
      const { data: userRow } = await supabase
        .from('users')
        .select('company_id, full_name, email')
        .eq('id', userId)
        .single();

      if (userRow?.company_id) {
        companyId = userRow.company_id;
      } else {
        // Create company for user if unassigned
        const compName = `${userRow?.full_name || req.user.email?.split('@')[0] || 'User'}'s Organization`;
        const { data: newComp, error: insertErr } = await supabase
          .from('companies')
          .insert({
            company_name: compName,
            industry: req.user.role || 'Buyer',
            city: null,
          })
          .select('id')
          .single();

        if (insertErr || !newComp?.id) {
          throw new Error(insertErr?.message || 'Failed to initialize company profile');
        }

        await supabase.from('users').update({ company_id: newComp.id }).eq('id', userId);
        companyId = newComp.id;
      }
    }

    if (!companyId) {
      return res.status(400).json({
        status: 'fail',
        message: 'Unable to identify company for authenticated user.',
      });
    }

    const { lat, lng, latitude, longitude, address, city, state, country } = req.body;
    const targetLat = lat !== undefined ? Number(lat) : (latitude !== undefined ? Number(latitude) : null);
    const targetLng = lng !== undefined ? Number(lng) : (longitude !== undefined ? Number(longitude) : null);

    if (targetLat === null || isNaN(targetLat) || targetLng === null || isNaN(targetLng)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please select your facility location before saving.',
      });
    }

    if (targetLat < -90 || targetLat > 90) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid latitude: must be between -90 and 90.',
      });
    }

    if (targetLng < -180 || targetLng > 180) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid longitude: must be between -180 and 180.',
      });
    }

    const sanitizedAddress = address ? String(address).trim().slice(0, 500) : '';
    const sanitizedCity = city ? String(city).trim().slice(0, 100) : '';
    const sanitizedState = state ? String(state).trim().slice(0, 100) : '';
    const sanitizedCountry = country ? String(country).trim().slice(0, 100) : 'India';

    const { data: updated, error } = await supabase
      .from('companies')
      .update({
        latitude: targetLat,
        longitude: targetLng,
        ...(sanitizedAddress && { address: sanitizedAddress }),
        ...(sanitizedCity && { city: sanitizedCity }),
        ...(sanitizedState && { state: sanitizedState }),
        ...(sanitizedCountry && { country: sanitizedCountry }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', companyId)
      .select('id, company_name, address, city, state, country, latitude, longitude, updated_at')
      .single();

    if (error) {
      throw error;
    }

    return res.status(200).json({
      status: 'success',
      message: 'Facility location saved successfully',
      data: {
        companyId: updated.id,
        companyName: updated.company_name,
        address: updated.address,
        city: updated.city,
        state: updated.state,
        country: updated.country,
        lat: Number(updated.latitude),
        lng: Number(updated.longitude),
        latitude: Number(updated.latitude),
        longitude: Number(updated.longitude),
        updatedAt: updated.updated_at,
      },
    });
  } catch (err) {
    console.error('saveFacilityLocation error:', err);
    return res.status(400).json({
      status: 'fail',
      message: err.message || 'Unable to save facility location. Please try again.',
    });
  }
};

module.exports = {
  getFacilityLocation,
  saveFacilityLocation,
};
