const express = require('express');
const router = express.Router();
const { supabase } = require('../config/postgres');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

// GET /api/v1/users/contacts (Authenticated for all trading roles)
router.get('/contacts', authenticate, async (req, res) => {
  if (!supabase) return res.status(200).json({ status: 'success', data: [] });

  try {
    const currentUserId = req.user.id;
    const currentUserRole = (req.user.role || '').toLowerCase();

    const { data: users, error } = await supabase
      .from('users')
      .select(`
        id, uuid, full_name, email, phone, is_verified, is_active, company_id,
        role:roles!users_role_id_fkey (name),
        company:companies!users_company_id_fkey (company_name, city, state, industry)
      `)
      .neq('id', currentUserId)
      .eq('is_active', true);

    if (error || !users) {
      const { data: simpleUsers } = await supabase.from('users').select('*').neq('id', currentUserId);
      return res.status(200).json({ status: 'success', data: simpleUsers || [] });
    }

    const formatted = (users || [])
      .map(({ role, company, ...rest }) => ({
        ...rest,
        role: Array.isArray(role) ? role[0]?.name : role?.name || 'Manufacturer',
        company_name: Array.isArray(company) ? company[0]?.company_name : company?.company_name || 'Enterprise Partner',
        city: Array.isArray(company) ? company[0]?.city : company?.city || '',
      }))
      .filter((u) => {
        if (String(u.id) === String(currentUserId)) return false;
        if (currentUserRole === 'admin' || currentUserRole === 'administrator') return true;
        if (currentUserRole === 'buyer') {
          return u.role.toLowerCase() === 'manufacturer' || u.role.toLowerCase() === 'admin' || u.role.toLowerCase() === 'administrator';
        }
        return u.role.toLowerCase() === 'buyer' || u.role.toLowerCase() === 'admin' || u.role.toLowerCase() === 'administrator';
      });

    res.status(200).json({ status: 'success', data: formatted });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// GET /api/v1/users
router.get('/', authenticate, authorize('Admin', 'Administrator'), async (req, res) => {
  if (!supabase) return res.status(200).json({ status: 'success', data: [] });

  try {
    const { data: users, error } = await supabase
      .from('users')
      .select(`
        id, uuid, full_name, email, phone, is_verified, is_active, created_at,
        role:roles!users_role_id_fkey (name),
        company:companies!users_company_id_fkey (company_name)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      // Fallback simple query
      const { data: simpleUsers } = await supabase.from('users').select('*').order('created_at', { ascending: false });
      return res.status(200).json({ status: 'success', data: simpleUsers || [] });
    }

    const formatted = (users || []).map(({ role, company, ...rest }) => ({
      ...rest,
      role: role?.name || 'Manufacturer',
      company_name: company?.company_name || '',
    }));

    res.status(200).json({ status: 'success', data: formatted });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// GET /api/v1/users/:id
router.get('/:id', authenticate, async (req, res) => {
  if (!supabase) return res.status(404).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { data: user, error } = await supabase
      .from('users')
      .select(`
        id, uuid, full_name, email, phone, is_verified, is_active, created_at, company_id, profile_image,
        role:roles!users_role_id_fkey (name),
        company:companies!users_company_id_fkey (company_name, city, state, industry)
      `)
      .eq('id', req.params.id)
      .single();

    if (error || !user) return res.status(404).json({ status: 'fail', message: 'User not found' });

    const { role, company, ...rest } = user;
    res.status(200).json({
      status: 'success',
      data: {
        ...rest,
        fullName: rest.full_name,
        profileImage: rest.profile_image,
        role: role?.name || 'Manufacturer',
        company_name: company?.company_name || '',
        city: company?.city || '',
        state: company?.state || '',
        industry: company?.industry || '',
      },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// PUT /api/v1/users/:id (Protected against IDOR & Mass Assignment)
router.put('/:id', authenticate, async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  const isAdmin = req.user.role === 'Admin' || req.user.role === 'Administrator';
  const isOwner = String(req.user.id) === String(req.params.id);

  if (!isOwner && !isAdmin) {
    return res.status(403).json({
      status: 'fail',
      message: 'Forbidden: You do not have permission to update another user profile.',
    });
  }

  try {
    const { fullName, phone, email, profileImage, profile_image } = req.body;
    const targetImage = profileImage !== undefined ? profileImage : profile_image;

    const { data: updated, error } = await supabase
      .from('users')
      .update({
        ...(fullName && { full_name: String(fullName).trim() }),
        ...(phone && { phone: String(phone).trim() }),
        ...(email && { email: String(email).trim().toLowerCase() }),
        ...(targetImage !== undefined && { profile_image: targetImage }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select('id, full_name, email, phone, profile_image')
      .single();

    if (error) throw error;
    res.status(200).json({
      status: 'success',
      message: 'User updated',
      data: {
        ...updated,
        fullName: updated.full_name,
        profileImage: updated.profile_image,
      },
    });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});


// PATCH /api/v1/users/:id/verify
router.patch('/:id/verify', authenticate, authorize('Admin', 'Administrator'), async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { isVerified } = req.body;
    const { data: updated, error } = await supabase
      .from('users')
      .update({ is_verified: isVerified, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select('id, is_verified')
      .single();

    if (error) throw error;
    res.status(200).json({ status: 'success', message: 'User verification updated', data: updated });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});

// PATCH /api/v1/users/:id/role
router.patch('/:id/role', authenticate, authorize('Admin', 'Administrator'), async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { role } = req.body;
    // Look up the role ID from the roles table
    const { data: roleRow } = await supabase.from('roles').select('id').ilike('name', role).single();
    const roleId = roleRow?.id || 1;

    const { data: updated, error } = await supabase
      .from('users')
      .update({ role_id: roleId, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select('id')
      .single();

    if (error) throw error;
    res.status(200).json({ status: 'success', message: 'User role updated', data: updated });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});

// DELETE /api/v1/users/:id
router.delete('/:id', authenticate, authorize('Admin', 'Administrator'), async (req, res) => {
  if (!supabase) return res.status(400).json({ status: 'fail', message: 'Database disconnected' });

  try {
    const { error } = await supabase.from('users').delete().eq('id', req.params.id);
    if (error) throw error;
    res.status(200).json({ status: 'success', message: 'User deactivated/deleted successfully' });
  } catch (err) {
    res.status(400).json({ status: 'fail', message: err.message });
  }
});

module.exports = router;
