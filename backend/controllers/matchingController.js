const predictionEngine = require('../services/predictionEngine');

class MatchingController {
  async getRecommendations(req, res) {
    try {
      const requirementId = req.params.id || req.params.requirementId || req.query.requirementId;
      const recommendations = await predictionEngine.getRecommendationsForUser(req.user, requirementId);
      res.status(200).json({ status: 'success', data: recommendations });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async getRequirementMatches(req, res) {
    try {
      const recommendations = await predictionEngine.getRecommendationsForUser(req.user, req.params.id);
      res.status(200).json({ status: 'success', data: recommendations });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async getMaterialMatches(req, res) {
    try {
      const recommendations = await predictionEngine.getRecommendationsForUser(req.user);
      const filtered = recommendations.filter((r) => String(r.materialId) === String(req.params.id) || String(r.id) === String(req.params.id));
      res.status(200).json({ status: 'success', data: filtered });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async recalculate(req, res) {
    try {
      const recommendations = await predictionEngine.getRecommendationsForUser(req.user);
      res.status(200).json({
        status: 'success',
        message: 'Intelligent material matching matrix recalculated',
        data: recommendations,
      });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }
}

module.exports = new MatchingController();
