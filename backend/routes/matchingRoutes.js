const express = require('express');
const router = express.Router();
const matchingController = require('../controllers/matchingController');
const authenticate = require('../middleware/authenticate');

router.get('/recommendations', authenticate, matchingController.getRecommendations);
router.get('/requirements/:id', authenticate, matchingController.getRequirementMatches);
router.get('/materials/:id', authenticate, matchingController.getMaterialMatches);
router.post('/recalculate', authenticate, matchingController.recalculate);

module.exports = router;
