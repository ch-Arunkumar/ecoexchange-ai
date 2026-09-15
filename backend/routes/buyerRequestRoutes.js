const express = require('express');
const router = express.Router();
const buyerRequestController = require('../controllers/buyerRequestController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const { validateCreateRequest, validateStatusUpdate } = require('../validators/buyerRequestValidator');

// Public/Admin list all requests
router.get('/', authenticate, buyerRequestController.getAllRequests);

// Buyer / Manufacturer procurement requirement endpoints
router.post(
  '/',
  authenticate,
  authorize('Buyer', 'Manufacturer', 'Admin', 'Administrator'),
  validateCreateRequest,
  validateRequest,
  buyerRequestController.createRequest
);

router.get(
  '/my',
  authenticate,
  authorize('Buyer', 'Manufacturer', 'Admin', 'Administrator'),
  buyerRequestController.getMyRequests
);

// Manufacturer incoming requests
router.get(
  '/company',
  authenticate,
  authorize('Manufacturer', 'Admin', 'Administrator'),
  buyerRequestController.getCompanyIncomingRequests
);

// Specific request view
router.get('/:id', authenticate, buyerRequestController.getRequestById);

// Update full requirement details
router.put(
  '/:id',
  authenticate,
  authorize('Buyer', 'Manufacturer', 'Admin', 'Administrator'),
  buyerRequestController.updateRequest
);

// Update status (Accept, Reject, Counter Offer, Cancel)
router.put(
  '/:id/status',
  authenticate,
  validateStatusUpdate,
  validateRequest,
  buyerRequestController.updateStatus
);

// Delete request
router.delete('/:id', authenticate, buyerRequestController.deleteRequest);

module.exports = router;
