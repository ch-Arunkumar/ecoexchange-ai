const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

// Standalone image analysis & verification endpoints
router.post('/analyze-image', materialController.verifyImage);
router.post('/verify-image', materialController.verifyImage);

// Material verification on existing listing (Requires owner authorization)
router.post('/:id/verify', authenticate, authorize('Manufacturer', 'Admin', 'Administrator'), materialController.verifyListing);

router.get('/:id/verification', materialController.getVerification);

// Material CRUD
router.get('/', materialController.getAllMaterials);
router.get('/my', authenticate, materialController.getMyListings);
router.get('/:id', materialController.getMaterialById);
router.post('/', authenticate, authorize('Manufacturer', 'Admin', 'Administrator'), materialController.createMaterial);
router.put('/:id', authenticate, authorize('Manufacturer', 'Admin', 'Administrator'), materialController.updateMaterial);
router.patch('/:id/status', authenticate, authorize('Manufacturer', 'Admin', 'Administrator'), materialController.updateStatus);
router.patch('/:id/location', authenticate, authorize('Manufacturer', 'Admin', 'Administrator'), materialController.updateLocation);
router.delete('/:id', authenticate, authorize('Manufacturer', 'Admin', 'Administrator'), materialController.deleteMaterial);

module.exports = router;

