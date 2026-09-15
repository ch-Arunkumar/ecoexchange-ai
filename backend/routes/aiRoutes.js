const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');

const optionalAuthenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const { verifyAccessToken } = require('../utils/jwt');
      req.user = verifyAccessToken(authHeader.split(' ')[1]);
    } catch (e) {}
  }
  next();
};

router.get('/predict/material/:id', authenticate, aiController.predictMaterial);
router.get('/predict/company/:id', authenticate, aiController.predictCompany);
router.get('/analytics', authenticate, aiController.getAnalytics);
router.get('/recommendations', authenticate, aiController.getRecommendations);
router.get('/recommendations/:requirementId', authenticate, aiController.getRecommendations);
router.get('/evaluation', authenticate, aiController.getEvaluation);
router.get('/telemetry', authenticate, authorize('Admin', 'Administrator'), aiController.getTelemetry);
router.post('/verify-material-image', optionalAuthenticate, aiController.verifyMaterialImage);

// Admin manual retraining trigger
router.post('/train', authenticate, authorize('Admin', 'Administrator'), aiController.trainModel);

module.exports = router;
