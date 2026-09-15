const notificationService = require('../services/notificationService');

class NotificationController {
  async getNotifications(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Authenticated session required.' });
      }
      const notifs = await notificationService.getNotifications(req.user.id);
      res.status(200).json({ status: 'success', data: notifs });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async markAllRead(req, res) {
    try {
      const data = await notificationService.markAllRead(req.user.id);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async markRead(req, res) {
    try {
      const isRead = req.body?.is_read !== undefined ? Boolean(req.body.is_read) : true;
      const data = await notificationService.markRead(req.params.id, req.user.id, isRead);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      const statusCode = err.status || err.statusCode || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async markUnread(req, res) {
    try {
      const data = await notificationService.markRead(req.params.id, req.user.id, false);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      const statusCode = err.status || err.statusCode || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async clearAllRead(req, res) {
    try {
      const data = await notificationService.clearAllRead(req.user.id);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async deleteNotification(req, res) {
    try {
      const data = await notificationService.deleteNotification(req.params.id, req.user.id);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      const statusCode = err.status || err.statusCode || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }
}


module.exports = new NotificationController();
