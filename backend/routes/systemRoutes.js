const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

router.get('/health', systemController.getHealth);
router.post('/backup', authenticate, authorize('Admin', 'Administrator'), systemController.triggerBackup);
router.post('/demo-reset', authenticate, authorize('Admin', 'Administrator'), systemController.toggleDemoMode);

module.exports = router;

