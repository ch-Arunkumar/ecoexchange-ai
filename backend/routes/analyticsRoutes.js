const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authenticate = require('../middleware/authenticate');

router.get('/platform', authenticate, analyticsController.getPlatformKPIs);
router.get('/dashboard-summary', authenticate, analyticsController.getDashboardSummary);
router.get('/company/:id', authenticate, analyticsController.getCompanyAnalytics);
router.get('/forecast', authenticate, analyticsController.getForecasts);
router.post('/reports/generate', authenticate, analyticsController.generateReport);

module.exports = router;
