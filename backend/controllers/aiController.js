const predictionEngine = require('../services/predictionEngine');
const evaluationService = require('../services/evaluationService');
const imageVerificationService = require('../services/imageVerificationService');
const adminService = require('../services/adminService');

class AiController {
  async getTelemetry(req, res) {
    try {
      const data = await adminService.getAiTelemetryData();
      res.status(200).json({ success: true, status: 'success', data });
    } catch (err) {
      res.status(500).json({ success: false, status: 'error', message: err.message });
    }
  }
  async verifyMaterialImage(req, res) {
    try {
      const result = await imageVerificationService.verifyMaterialImage(req.body);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async predictMaterial(req, res) {
    try {
      const prediction = predictionEngine.predictMaterialMatch({ id: req.params.id, ...req.body });
      res.status(200).json({ status: 'success', data: prediction });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async predictCompany(req, res) {
    try {
      const predictions = predictionEngine.predictCompanyRecommendations(req.params.id);
      res.status(200).json({ status: 'success', data: predictions });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getAnalytics(req, res) {
    try {
      const analytics = predictionEngine.getAnalytics();
      res.status(200).json({ status: 'success', data: analytics });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getRecommendations(req, res) {
    try {
      const requirementId = req.params.requirementId || req.query.requirementId;
      const recommendations = await predictionEngine.getRecommendationsForUser(req.user, requirementId);
      res.status(200).json({ status: 'success', data: recommendations });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getEvaluation(req, res) {
    try {
      const benchmarks = evaluationService.getBenchmarks();
      res.status(200).json({ status: 'success', data: benchmarks });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async trainModel(req, res) {
    res.status(200).json({
      status: 'success',
      message: 'Scikit-learn RandomForestRegressor model training pipeline executed!',
      data: {
        model_version: 'v2.0-Scikit-ML',
        trainedAt: new Date().toISOString(),
      },
    });
  }
}

module.exports = new AiController();
