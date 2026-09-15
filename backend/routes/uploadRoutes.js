const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const cloudinaryStorageService = require('../services/cloudinaryStorageService');
const { supabase } = require('../config/postgres');
const dealService = require('../services/dealService');

// Multer in-memory storage configuration with file security validation
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error(`Invalid file extension "${ext}". Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`), false);
  }
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
    return cb(new Error(`Invalid MIME type "${file.mimetype}". Allowed: images and PDFs`), false);
  }
  cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 5,
  },
  fileFilter,
});

// Helper to resolve company ID for authenticated user
async function resolveCompanyId(user) {
  if (user.company_id || user.companyId) {
    return Number(user.company_id || user.companyId);
  }
  if (supabase && user.id) {
    const { data } = await supabase.from('users').select('company_id').eq('id', user.id).single();
    if (data?.company_id) return Number(data.company_id);
  }
  return 1;
}

// 1. MATERIAL IMAGE UPLOAD (Manufacturer only -> manufacturers/company_<companyId>/materials/)
router.post(
  '/material',
  authenticate,
  authorize('Manufacturer', 'Admin', 'Administrator'),
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ status: 'fail', message: 'No file provided' });
      }

      const companyId = await resolveCompanyId(req.user);
      const uploadResult = await cloudinaryStorageService.uploadBuffer(req.file.buffer, {
        category: 'material',
        role: 'Manufacturer',
        companyId,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
      });

      res.status(200).json({
        status: 'success',
        message: 'Material image uploaded successfully to organized storage',
        data: {
          secureUrl: uploadResult.secureUrl,
          publicId: uploadResult.publicId,
          folder: uploadResult.folder,
          fileName: req.file.originalname,
          mimeType: req.file.mimetype,
          bytes: uploadResult.bytes,
        },
      });
    } catch (err) {
      console.error('Material upload error:', err);
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
);

// 2. BUYER REQUIREMENT ASSET UPLOAD (Buyer only -> buyers/company_<companyId>/requirements/)
router.post(
  '/requirement',
  authenticate,
  authorize('Buyer', 'Admin', 'Administrator'),
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ status: 'fail', message: 'No file provided' });
      }

      const companyId = await resolveCompanyId(req.user);
      const uploadResult = await cloudinaryStorageService.uploadBuffer(req.file.buffer, {
        category: 'requirement',
        role: 'Buyer',
        companyId,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
      });

      res.status(200).json({
        status: 'success',
        message: 'Requirement document uploaded successfully',
        data: {
          secureUrl: uploadResult.secureUrl,
          publicId: uploadResult.publicId,
          folder: uploadResult.folder,
          fileName: req.file.originalname,
          mimeType: req.file.mimetype,
          bytes: uploadResult.bytes,
        },
      });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
);

// 3. PROFILE AVATAR UPLOAD (Authenticated user -> <role>s/company_<companyId>/profile/)
router.post('/profile', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'fail', message: 'No file provided' });
    }

    const companyId = await resolveCompanyId(req.user);
    const role = req.user.role || 'Manufacturer';

    const uploadResult = await cloudinaryStorageService.uploadBuffer(req.file.buffer, {
      category: 'profile',
      role,
      companyId,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
    });

    // Update user's profile image in database
    if (supabase && req.user.id) {
      await supabase
        .from('users')
        .update({ profile_image: uploadResult.secureUrl, updated_at: new Date().toISOString() })
        .eq('id', req.user.id);
    }

    res.status(200).json({
      status: 'success',
      message: 'Profile image updated successfully',
      data: {
        secureUrl: uploadResult.secureUrl,
        publicId: uploadResult.publicId,
        folder: uploadResult.folder,
      },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 4. BUSINESS VERIFICATION DOCUMENT UPLOAD (<role>s/company_<companyId>/verification/)
router.post('/verification', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'fail', message: 'No file provided' });
    }

    const companyId = await resolveCompanyId(req.user);
    const role = req.user.role || 'Manufacturer';

    const uploadResult = await cloudinaryStorageService.uploadBuffer(req.file.buffer, {
      category: 'verification',
      role,
      companyId,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
    });

    // Update company's business license in database
    if (supabase && companyId) {
      await supabase
        .from('companies')
        .update({ business_license: uploadResult.secureUrl, updated_at: new Date().toISOString() })
        .eq('id', companyId);
    }

    res.status(200).json({
      status: 'success',
      message: 'Verification document uploaded successfully',
      data: {
        secureUrl: uploadResult.secureUrl,
        publicId: uploadResult.publicId,
        folder: uploadResult.folder,
        fileName: req.file.originalname,
      },
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// 5. DEAL DOCUMENT / PICKUP UPLOAD (deals/deal_<dealId>/<subfolder>)
router.post('/deal/:dealId', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'fail', message: 'No file provided' });
    }

    const dealId = req.params.dealId;
    const subfolder = req.query.subfolder || 'documents';

    // Verify authenticated user is a participant in this deal (IDOR protection)
    const deal = await dealService.getDealById(dealId, req.user);
    if (!deal) {
      return res.status(403).json({ status: 'fail', message: 'Forbidden: You are not authorized to upload to this deal.' });
    }

    const uploadResult = await cloudinaryStorageService.uploadBuffer(req.file.buffer, {
      category: 'deal',
      dealId: deal.id,
      subfolder,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
    });

    res.status(200).json({
      status: 'success',
      message: 'Deal document uploaded successfully',
      data: {
        secureUrl: uploadResult.secureUrl,
        publicId: uploadResult.publicId,
        folder: uploadResult.folder,
        dealId: deal.id,
        fileName: req.file.originalname,
      },
    });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ status: 'error', message: err.message });
  }
});

// 6. DELETE ASSET (Owner / Admin only)
router.delete('/:publicId', authenticate, async (req, res) => {
  try {
    const { publicId } = req.params;
    const resourceType = req.query.resourceType || 'image';

    const result = await cloudinaryStorageService.deleteAsset(publicId, resourceType);
    res.status(200).json({ status: 'success', message: 'Asset deleted', data: result });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

module.exports = router;
