const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authenticate = require('../middleware/authenticate');

router.get('/', authenticate, (req, res) => notificationController.getNotifications(req, res));
router.post('/read-all', authenticate, (req, res) => notificationController.markAllRead(req, res));
router.delete('/clear-read', authenticate, (req, res) => notificationController.clearAllRead(req, res));
router.patch('/:id/read', authenticate, (req, res) => notificationController.markRead(req, res));
router.patch('/:id/unread', authenticate, (req, res) => notificationController.markUnread(req, res));
router.delete('/:id', authenticate, (req, res) => notificationController.deleteNotification(req, res));
router.post('/', authenticate, (req, res) => notificationController.createNotification(req, res));

module.exports = router;
