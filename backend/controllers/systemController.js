const healthService = require('../services/healthService');
const backupService = require('../services/backupService');

class SystemController {
  async getHealth(req, res) {
    try {
      const health = await healthService.getSystemHealth();
      res.status(200).json({ status: 'success', data: health });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async triggerBackup(req, res) {
    try {
      const backup = await backupService.triggerBackup();
      res.status(201).json({ status: 'success', data: backup });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async toggleDemoMode(req, res) {
    try {
      const result = await backupService.resetDemoMode();
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
}

module.exports = new SystemController();
