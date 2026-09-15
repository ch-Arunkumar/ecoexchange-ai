const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

// All Admin routes require authentication and Admin role (returns 401 if unauthenticated, 403 if Buyer/Manufacturer)
router.use(authenticate, authorize('Admin', 'Administrator'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.get('/materials', adminController.getMaterials);
router.patch('/materials/:id/status', adminController.updateMaterialStatus);
router.get('/requests', adminController.getRequests);
router.get('/deals', adminController.getDeals);
router.get('/ai/telemetry', adminController.getAiTelemetry);
router.get('/telemetry', adminController.getAiTelemetry);
router.get('/audit-logs', adminController.getAuditLogs);

module.exports = router;
