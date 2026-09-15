const express = require('express');
const router = express.Router();
const sustainabilityController = require('../controllers/sustainabilityController');
const authenticate = require('../middleware/authenticate');

router.get('/dashboard', authenticate, sustainabilityController.getDashboard);
router.get('/company/:id', authenticate, sustainabilityController.getCompanyImpact);
router.get('/platform', authenticate, sustainabilityController.getPlatformImpact);
router.get('/report/:id', authenticate, sustainabilityController.getReportById);
router.post('/generate-report', authenticate, sustainabilityController.generateReport);

module.exports = router;
