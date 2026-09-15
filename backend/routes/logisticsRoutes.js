const express = require('express');
const router = express.Router();
const logisticsController = require('../controllers/logisticsController');
const authenticate = require('../middleware/authenticate');

router.get('/shipments', authenticate, logisticsController.getShipments);
router.post('/routes', authenticate, logisticsController.optimizeRoute);
router.post('/schedule', authenticate, logisticsController.schedulePickup);
router.patch('/status', authenticate, logisticsController.updateStatus);

module.exports = router;
