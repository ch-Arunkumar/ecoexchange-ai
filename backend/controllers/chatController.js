const chatService = require('../services/chatService');

class ChatController {
  async getConversations(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const convs = await chatService.getConversations(req.user.id);
      res.status(200).json({ status: 'success', data: convs });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async createConversation(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const targetUserId = parseInt(req.body.targetUserId || req.body.userId, 10);
      if (!targetUserId || isNaN(targetUserId)) {
        return res.status(400).json({ status: 'fail', message: 'Valid targetUserId is required' });
      }
      if (String(targetUserId) === String(req.user.id)) {
        return res.status(400).json({ status: 'fail', message: 'Cannot start a conversation with yourself' });
      }
      const convId = await chatService.createOrGetConversation(req.user.id, targetUserId);
      res.status(201).json({ status: 'success', data: { id: convId } });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getConversationById(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const messages = await chatService.getMessages(req.params.id, req.user.id);
      res.status(200).json({ status: 'success', data: messages });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async getMessages(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const messages = await chatService.getMessages(req.params.id, req.user.id);
      res.status(200).json({ status: 'success', data: messages });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async sendMessage(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const textContent = req.body.content || req.body.message;
      if (!textContent || !textContent.trim()) {
        return res.status(400).json({ status: 'fail', message: 'Message content cannot be empty' });
      }
      const message = await chatService.sendMessage(req.params.id, req.user, {
        message: textContent.trim(),
        receiverId: req.body.receiverId,
      });
      res.status(201).json({ status: 'success', data: message });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async togglePin(req, res) {
    res.status(200).json({ status: 'success', message: 'Pin toggled' });
  }

  async toggleArchive(req, res) {
    res.status(200).json({ status: 'success', message: 'Archive toggled' });
  }

  async deleteConversation(req, res) {
    res.status(200).json({ status: 'success', message: 'Conversation deleted' });
  }

  async updateMessage(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const newContent = req.body.content || req.body.message;
      if (!newContent || !newContent.trim()) {
        return res.status(400).json({ status: 'fail', message: 'Message content cannot be empty' });
      }
      const updated = await chatService.updateMessage(req.params.messageId, req.user.id, newContent.trim());
      res.status(200).json({ status: 'success', data: updated });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }

  async deleteMessage(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ status: 'error', message: 'Unauthorized. Token required.' });
      }
      const deleted = await chatService.deleteMessage(req.params.messageId, req.user.id);
      res.status(200).json({ status: 'success', data: deleted });
    } catch (err) {
      const statusCode = err.status || 500;
      res.status(statusCode).json({ status: 'error', message: err.message });
    }
  }
}

module.exports = new ChatController();
