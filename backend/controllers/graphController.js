const graphService = require('../services/graphService');

class GraphController {
  async getFullNetwork(req, res) {
    try {
      const data = await graphService.getFullNetwork();
      res.status(200).json({
        status: 'success',
        data,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getCompanyGraph(req, res) {
    try {
      const data = await graphService.getCompanyGraph(req.params.id);
      res.status(200).json({
        status: 'success',
        data,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getMaterialGraph(req, res) {
    try {
      const data = await graphService.getMaterialGraph(req.params.id);
      res.status(200).json({
        status: 'success',
        data,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getCompanyRelations(req, res) {
    try {
      const data = await graphService.getCompanyRelations(req.params.id);
      res.status(200).json({
        status: 'success',
        data,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }
}

module.exports = new GraphController();
