const esgService = require('../services/esgService');

class SustainabilityController {
  async getDashboard(req, res) {
    try {
      const data = await esgService.getCompanyDashboard(req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getCompanyImpact(req, res) {
    try {
      const requestedCompanyId = Number(req.params.id);
      const userCompanyId = Number(req.user?.company_id || req.user?.companyId);
      const isAdmin = req.user?.role === 'Admin' || req.user?.role === 'Administrator';

      if (!isAdmin && requestedCompanyId !== userCompanyId) {
        return res.status(403).json({
          status: 'fail',
          message: "Unauthorized. You cannot access another company's private sustainability data.",
        });
      }

      const data = await esgService.getCompanyDashboard(requestedCompanyId);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getPlatformImpact(req, res) {
    try {
      const data = await esgService.getPlatformImpact();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getReportById(req, res) {
    try {
      const dashboard = await esgService.getCompanyDashboard(req.user);
      res.status(200).json({
        status: 'success',
        data: {
          reportId: req.params.id,
          generatedAt: new Date().toISOString(),
          metrics: dashboard,
        },
      });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async generateReport(req, res) {
    try {
      const dashboard = await esgService.getCompanyDashboard(req.user);
      const reportId = `ESG-${Date.now()}`;
      res.status(201).json({
        status: 'success',
        message: 'ESG Sustainability Report generated successfully',
        data: {
          reportId,
          generatedAt: new Date().toISOString(),
          metrics: dashboard,
        },
      });
    } catch (err) {
      res.status(400).json({ status: 'fail', message: err.message });
    }
  }
}

module.exports = new SustainabilityController();
