const express = require('express');
const router = express.Router();
const dealController = require('../controllers/dealController');
const authenticate = require('../middleware/authenticate');
const validateRequest = require('../middleware/validateRequest');
const {
  validateCreateDeal,
  validateUpdateStatus,
  validateUpdateShipment,
  validateUpdatePayment,
} = require('../validators/dealValidator');

// Public/Admin list deals
router.get('/', authenticate, dealController.getAllDeals);

// Create new deal
router.post('/', authenticate, validateCreateDeal, validateRequest, dealController.createDeal);

// Get current user's deals
router.get('/my', authenticate, dealController.getMyDeals);

// Get deal by ID or Deal Number
router.get('/:id', authenticate, dealController.getDealById);

// Get authoritative ESG certificate calculation for completed deal
router.get('/:id/esg', authenticate, dealController.getDealEsg);

// Get deal logistics details
router.get('/:id/logistics', authenticate, dealController.getLogistics);

// SPRINT 5: Buyer schedules pickup with vehicle details
router.patch('/:id/schedule-pickup', authenticate, dealController.schedulePickup);
router.patch('/:id/logistics', authenticate, dealController.schedulePickup);

// SPRINT 5: Manufacturer confirms material collected from facility
router.patch('/:id/confirm-pickup', authenticate, dealController.confirmPickup);
router.patch('/:id/ready-for-pickup', authenticate, dealController.confirmPickup);

// SPRINT 5: Complete deal
router.patch('/:id/complete', authenticate, dealController.completeDeal);
router.patch('/:id/mark-received', authenticate, dealController.completeDeal);

// SPRINT 11: Live Pickup Vehicle Tracking Endpoints
router.get('/:id/tracking', authenticate, dealController.getTracking);
router.post('/:id/tracking/start', authenticate, dealController.startTracking);
router.post('/:id/tracking/location', authenticate, dealController.updateTrackingLocation);
router.post('/:id/tracking/stop', authenticate, dealController.stopTracking);

// Generic status, shipment, and payment update endpoints
router.patch('/:id/status', authenticate, validateUpdateStatus, validateRequest, dealController.updateStatus);
router.patch('/:id/shipment', authenticate, validateUpdateShipment, validateRequest, dealController.updateShipment);
router.patch('/:id/payment', authenticate, validateUpdatePayment, validateRequest, dealController.updatePayment);

module.exports = router;

