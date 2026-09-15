const adminService = require('../services/adminService');

class AdminController {
  async getStats(req, res) {
    try {
      const data = await adminService.getPlatformStats();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getUsers(req, res) {
    try {
      const search = req.query.search || '';
      const data = await adminService.getUsers(search);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async updateUserStatus(req, res) {
    try {
      const { isActive } = req.body;
      const data = await adminService.updateUserStatus(req.params.id, isActive);
      res.status(200).json({ status: 'success', message: 'User status updated', data });
    } catch (err) {
      res.status(400).json({ status: 'fail', message: err.message });
    }
  }

  async getMaterials(req, res) {
    try {
      const data = await adminService.getMaterials();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async updateMaterialStatus(req, res) {
    try {
      const { status } = req.body;
      const data = await adminService.updateMaterialStatus(req.params.id, status);
      res.status(200).json({ status: 'success', message: 'Material status updated', data });
    } catch (err) {
      res.status(400).json({ status: 'fail', message: err.message });
    }
  }

  async getRequests(req, res) {
    try {
      const data = await adminService.getRequests();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getDeals(req, res) {
    try {
      const data = await adminService.getDeals();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getAiTelemetry(req, res) {
    try {
      const data = await adminService.getAiTelemetryData();
      res.status(200).json({ success: true, status: 'success', data });
    } catch (err) {
      res.status(500).json({ success: false, status: 'error', message: err.message });
    }
  }

  async getAuditLogs(req, res) {
    try {
      const auditService = require('../services/auditService');
      const data = await auditService.getRecentLogs(50);
      res.status(200).json({ success: true, status: 'success', data });
    } catch (err) {
      res.status(500).json({ success: false, status: 'error', message: err.message });
    }
  }
}

module.exports = new AdminController();
