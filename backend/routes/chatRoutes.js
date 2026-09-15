const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authenticate = require('../middleware/authenticate');

router.get('/conversations', authenticate, (req, res) => chatController.getConversations(req, res));
router.post('/conversations', authenticate, (req, res) => chatController.createConversation(req, res));
router.get('/conversations/:id', authenticate, (req, res) => chatController.getConversationById(req, res));
router.post('/conversations/:id/messages', authenticate, (req, res) => chatController.sendMessage(req, res));
router.patch('/conversations/:id/pin', authenticate, (req, res) => chatController.togglePin(req, res));
router.patch('/conversations/:id/archive', authenticate, (req, res) => chatController.toggleArchive(req, res));
router.delete('/conversations/:id', authenticate, (req, res) => chatController.deleteConversation(req, res));
router.put('/messages/:messageId', authenticate, (req, res) => chatController.updateMessage(req, res));
router.delete('/messages/:messageId', authenticate, (req, res) => chatController.deleteMessage(req, res));

module.exports = router;
