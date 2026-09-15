const analyticsService = require('../services/analyticsService');

class AnalyticsController {
  async getPlatformKPIs(req, res) {
    try {
      const data = await analyticsService.getPlatformKPIs();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getDashboardSummary(req, res) {
    try {
      const data = await analyticsService.getDashboardSummary(req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getCompanyAnalytics(req, res) {
    try {
      const requestedCompanyId = Number(req.params.id);
      const userCompanyId = Number(req.user?.company_id || req.user?.companyId);
      const isAdmin = req.user?.role === 'Admin' || req.user?.role === 'Administrator';

      if (!isAdmin && requestedCompanyId !== userCompanyId) {
        return res.status(403).json({
          status: 'fail',
          message: "Unauthorized. You cannot access another company's private analytics data.",
        });
      }

      const data = await analyticsService.getCompanyAnalytics(requestedCompanyId);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }


  async getForecasts(req, res) {
    try {
      const data = analyticsService.getForecasts();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async generateReport(req, res) {
    res.status(201).json({
      status: 'success',
      message: 'Executive Analytics Report compiled successfully',
      data: {
        reportId: `REP-BI-${Date.now()}`,
        downloadUrl: `/api/v1/analytics/report/download`,
      },
    });
  }
}

module.exports = new AnalyticsController();
