const express = require('express');
const router = express.Router();
const { supabase } = require('../config/postgres');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

// GET /api/v1/companies
router.get('/', async (req, res) => {
  if (!supabase) return res.status(200).json({ status: 'success', data: [] });

  try {
    const { data: companies, error } = await supabase
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ status: 'success', data: companies || [] });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

const { getFacilityLocation, saveFacilityLocation } = require('../controllers/facilityLocationController');
const paymentService = require('../services/paymentService');
const cloudinaryStorageService = require('../services/cloudinaryStorageService');
const multer = require('multer');
const path = require('path');

const ALLOWED_QR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const ALLOWED_QR_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

const qrUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_QR_EXTS.includes(ext) || !ALLOWED_QR_TYPES.includes(file.mimetype.toLowerCase())) {
      return cb(new Error('Invalid image format. Allowed: PNG, JPG, JPEG, WEBP (Max 5MB)'), false);
    }
    cb(null, true);
  },
});

// Helper to resolve company ID for authenticated user
async function resolveUserCompanyId(user) {
  if (user.company_id || user.companyId) {
    return Number(user.company_id || user.companyId);
  }
  if (supabase && user.id) {
    const { data } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (data?.company_id) return Number(data.company_id);
  }
  return null;
}

// GET /api/v1/companies/payment-details (Manufacturer only)
router.get('/payment-details', authenticate, async (req, res) => {
  const rawRole = (req.user?.role?.name || req.user?.role || '').toLowerCase();
  const isManufacturer = rawRole === 'manufacturer' || rawRole === 'admin' || rawRole === 'administrator';
  if (!isManufacturer) {
    return res.status(403).json({ status: 'fail', message: 'Forbidden: Only manufacturers can configure payment details.' });
  }

  const companyId = await resolveUserCompanyId(req.user);
  if (!companyId) {
    return res.status(400).json({ status: 'fail', message: 'No registered company found for this manufacturer account.' });
  }

  const profile = await paymentService.getManufacturerProfile(companyId);
  res.status(200).json({ status: 'success', data: profile });
});

// PUT /api/v1/companies/payment-details (Manufacturer only)
router.put('/payment-details', authenticate, async (req, res) => {
  const rawRole = (req.user?.role?.name || req.user?.role || '').toLowerCase();
  const isManufacturer = rawRole === 'manufacturer' || rawRole === 'admin' || rawRole === 'administrator';
  if (!isManufacturer) {
    return res.status(403).json({ status: 'fail', message: 'Forbidden: Only manufacturers can configure payment details.' });
  }

  const companyId = await resolveUserCompanyId(req.user);
  if (!companyId) {
    return res.status(400).json({ status: 'fail', message: 'No registered company found for this manufacturer account.' });
  }

  const existing = (await paymentService.getManufacturerProfile(companyId)) || {};
  const qrImageUrl =
    req.body.qrImageUrl !== undefined && req.body.qrImageUrl !== ''
      ? req.body.qrImageUrl
      : existing.qrImageUrl || null;

  const updated = await paymentService.saveManufacturerProfile(companyId, {
    ...existing,
    ...req.body,
    qrImageUrl,
  });

  res.status(200).json({ status: 'success', message: 'Payment details saved successfully', data: updated });
});

// POST /api/v1/companies/payment-details/qr (Upload/Update QR Code)
router.post('/payment-details/qr', authenticate, qrUpload.single('file'), async (req, res) => {
  try {
    const rawRole = (req.user?.role?.name || req.user?.role || '').toLowerCase();
    const isManufacturer = rawRole === 'manufacturer' || rawRole === 'admin' || rawRole === 'administrator';
    if (!isManufacturer) {
      return res.status(403).json({ status: 'fail', message: 'Forbidden: Only manufacturers can upload payment QR codes.' });
    }

    if (!req.file) {
      return res.status(400).json({ status: 'fail', message: 'No file provided. Please select a PNG, JPG, JPEG, or WEBP image.' });
    }

    const companyId = await resolveUserCompanyId(req.user);
    if (!companyId) {
      return res.status(400).json({ status: 'fail', message: 'No registered company found for this manufacturer account.' });
    }

    const uploadResult = await cloudinaryStorageService.uploadBuffer(req.file.buffer, {
      category: 'payment-qr',
      role: 'Manufacturer',
      companyId,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
    });

    const existing = await paymentService.getManufacturerProfile(companyId) || {};
    const updated = await paymentService.saveManufacturerProfile(companyId, {
      ...existing,
      qrImageUrl: uploadResult.secureUrl,
    });

    res.status(200).json({
      status: 'success',
      message: 'Payment QR code uploaded successfully.',
      data: { qrImageUrl: uploadResult.secureUrl, profile: updated },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// DELETE /api/v1/companies/payment-details/qr (Remove QR Code)
router.delete('/payment-details/qr', authenticate, async (req, res) => {
  const rawRole = (req.user?.role?.name || req.user?.role || '').toLowerCase();
  const isManufacturer = rawRole === 'manufacturer' || rawRole === 'admin' || rawRole === 'administrator';
  if (!isManufacturer) {
    return res.status(403).json({ status: 'fail', message: 'Forbidden: Only manufacturers can modify payment details.' });
  }

  const companyId = await resolveUserCompanyId(req.user);
  if (!companyId) {
    return res.status(400).json({ status: 'fail', message: 'No registered company found for this manufacturer account.' });
  }

  const existing = await paymentService.getManufacturerProfile(companyId) || {};
  const updated = await paymentService.saveManufacturerProfile(companyId, {
    ...existing,
    qrImageUrl: null,
  });

  res.status(200).json({ status: 'success', message: 'Payment QR code removed successfully', data: updated });
});

// GET /api/v1/companies/facility-location (Authenticated user's company facility location)
router.get('/facility-location', authenticate, getFacilityLocation);

// PUT /api/v1/companies/facility-location (Update authenticated user's company facility location)
router.put('/facility-location', authenticate, saveFacilityLocation);

// GET /api/v1/companies/:id
router.get('/:id', async (req, res) => {
  if (!supabase) return res.status(404).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { data: company, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !company) return res.status(404).json({ status: 'fail', message: 'Company not found' });
    res.status(200).json({ status: 'success', data: company });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// POST /api/v1/companies
router.post('/', authenticate, async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { companyName, industry, address, city, state, gstNumber, latitude, longitude, lat, lng } = req.body;
    const targetLat = lat !== undefined ? Number(lat) : (latitude !== undefined ? Number(latitude) : null);
    const targetLng = lng !== undefined ? Number(lng) : (longitude !== undefined ? Number(longitude) : null);

    const { data: inserted, error } = await supabase
      .from('companies')
      .insert({
        company_name: companyName,
        industry: industry || 'General',
        address: address || '',
        city: city || 'Hyderabad',
        state: state || 'Telangana',
        gst_number: gstNumber || '',
        ...(targetLat !== null && !isNaN(targetLat) && { latitude: targetLat }),
        ...(targetLng !== null && !isNaN(targetLng) && { longitude: targetLng }),
      })
      .select('*')
      .single();

    if (error) throw error;
    res.status(201).json({ status: 'success', message: 'Company created', data: inserted });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});

// PUT /api/v1/companies/:id (Protected against IDOR)
router.put('/:id', authenticate, async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  const isAdmin = req.user.role === 'Admin' || req.user.role === 'Administrator';
  let userCompId = req.user.company_id || req.user.companyId;

  // Canonical database verification of user's company
  if (!userCompId && req.user.id) {
    const { data: userRow } = await supabase
      .from('users')
      .select('company_id')
      .eq('id', req.user.id)
      .single();
    if (userRow?.company_id) {
      userCompId = userRow.company_id;
    }
  }

  const isOwnerCompany = userCompId && Number(userCompId) === Number(req.params.id);

  if (!isOwnerCompany && !isAdmin) {
    return res.status(403).json({
      status: 'fail',
      message: 'Forbidden: You do not have permission to update another company profile.',
    });
  }

  try {
    const { companyName, industry, address, city, state, website, description, gstNumber, gst, latitude, longitude, lat, lng } = req.body;
    const gstVal = gstNumber || gst;
    const targetLat = lat !== undefined ? Number(lat) : (latitude !== undefined ? Number(latitude) : null);
    const targetLng = lng !== undefined ? Number(lng) : (longitude !== undefined ? Number(longitude) : null);

    const { data: updated, error } = await supabase
      .from('companies')
      .update({
        ...(companyName && { company_name: String(companyName).trim() }),
        ...(industry && { industry: String(industry).trim() }),
        ...(address && { address: String(address).trim() }),
        ...(city && { city: String(city).trim() }),
        ...(state && { state: String(state).trim() }),
        ...(website && { website: String(website).trim() }),
        ...(description && { description: String(description).trim() }),
        ...(gstVal !== undefined && { gst_number: String(gstVal).trim() }),
        ...(targetLat !== null && !isNaN(targetLat) && { latitude: targetLat }),
        ...(targetLng !== null && !isNaN(targetLng) && { longitude: targetLng }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select('*')
      .single();

    if (error) throw error;
    res.status(200).json({ status: 'success', message: 'Company updated', data: updated });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});


// PATCH /api/v1/companies/:id/verify
router.patch('/:id/verify', authenticate, authorize('Admin', 'Administrator'), async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { verificationStatus } = req.body;
    const { data: updated, error } = await supabase
      .from('companies')
      .update({ verification_status: verificationStatus || 'Verified', updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select('id, verification_status')
      .single();

    if (error) throw error;
    res.status(200).json({ status: 'success', message: 'Company verification status updated', data: updated });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});

// DELETE /api/v1/companies/:id
router.delete('/:id', authenticate, authorize('Admin', 'Administrator'), async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { error } = await supabase.from('companies').delete().eq('id', req.params.id);
    if (error) throw error;
    res.status(200).json({ status: 'success', message: 'Company deleted successfully' });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});

module.exports = router;
