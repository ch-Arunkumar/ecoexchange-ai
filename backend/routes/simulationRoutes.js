const express = require('express');
const router = express.Router();
const simulationController = require('../controllers/simulationController');
const authenticate = require('../middleware/authenticate');

router.post('/run', authenticate, simulationController.runSimulation);
router.get('/network', authenticate, simulationController.getNetwork);

module.exports = router;
