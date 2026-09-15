const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;
// Track userId (string) -> Set of active socket IDs (multi-tab support)
const userSockets = new Map();

const getOnlineUserIds = () => {
  return Array.from(userSockets.keys());
};

const isUserOnline = (userId) => {
  if (!userId) return false;
  const set = userSockets.get(String(userId));
  return !!(set && set.size > 0);
};

const initSocketServer = (server) => {
  const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((o) => o.trim())
    : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

  io = socketIo(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        return callback(null, true); // Dev resilient origin reflection
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  // JWT Socket Authentication Middleware
  io.use((socket, next) => {
    try {
      const authHeader = socket.handshake.headers?.authorization;
      const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
      const token = socket.handshake.auth?.token || bearerToken || socket.handshake.query?.token;

      if (!token) {
        return next(new Error('Authentication token required for Socket.IO'));
      }

      const secret = process.env.JWT_SECRET;
      if (!secret) {
        return next(new Error('Server configuration error: JWT_SECRET is not configured'));
      }
      const decoded = jwt.verify(token, secret);

      const userId = decoded.id || decoded.userId;
      if (!userId) {
        return next(new Error('Invalid token payload: missing user identifier.'));
      }

      // Attach normalized authenticated identity directly to socket
      socket.user = {
        id: userId,
        userId: userId,
        email: decoded.email,
        role: decoded.role || 'Manufacturer',
      };

      next();
    } catch (err) {
      console.warn('⚠️ Socket Handshake Auth Error:', err.message);
      return next(new Error('Invalid or expired socket token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user?.userId;
    const uidStr = String(userId);

    // 1. Automatically join personal user room & public broadcast channels
    const userRoom = `user:${userId}`;
    socket.join(userRoom);
    socket.join('feed:materials');
    socket.join('feed:requirements');

    const wasOnline = userSockets.has(uidStr) && userSockets.get(uidStr).size > 0;
    if (!userSockets.has(uidStr)) {
      userSockets.set(uidStr, new Set());
    }
    userSockets.get(uidStr).add(socket.id);

    console.log(`🔌 [Socket.IO] Connected & Authenticated: ${socket.id} (User ID: ${uidStr}, Role: ${socket.user.role}, active tabs: ${userSockets.get(uidStr).size})`);

    // Emit initial status & active online users list to connecting socket
    socket.emit('connection_established', {
      status: 'authenticated',
      user: socket.user,
      timestamp: new Date().toISOString(),
    });
    socket.emit('online_users_list', { onlineUserIds: getOnlineUserIds() });

    if (!wasOnline) {
      io.emit('user_online', { userId, status: 'online', timestamp: new Date() });
    }

    // Client requests fresh online users list
    socket.on('get_online_users', () => {
      socket.emit('online_users_list', { onlineUserIds: getOnlineUserIds() });
    });

    // =========================================================================
    // ROOM MANAGEMENT & ACCESS CONTROL
    // =========================================================================

    // Join Deal Room with strict database authorization check
    socket.on('join_deal', async ({ dealId }) => {
      try {
        if (!dealId) throw new Error('dealId is required to join deal room.');
        const dealService = require('../services/dealService');
        await dealService.getDealById(dealId, socket.user);
        const room = `deal:${dealId}`;
        socket.join(room);
        console.log(`🚚 Socket ${socket.id} (User #${socket.user.id}) authorized & joined deal room: ${room}`);
        socket.emit('deal:joined', { dealId, room, success: true });
      } catch (err) {
        console.warn(`⛔ Unauthorized deal room join attempt by User #${socket.user?.id} for Deal [${dealId}]: ${err.message}`);
        socket.emit('error', { message: 'Access denied. You are not an authorized participant in this deal.' });
      }
    });

    // Leave Deal Room
    socket.on('leave_deal', ({ dealId }) => {
      const room = `deal:${dealId}`;
      socket.leave(room);
      console.log(`🚪 Socket ${socket.id} left deal room: ${room}`);
      socket.emit('deal:left', { dealId, room });
    });

    // Join Conversation Room with strict verification
    socket.on('join_conversation', async ({ conversationId }) => {
      try {
        if (!conversationId) throw new Error('conversationId is required');
        const chatService = require('../services/chatService');
        await chatService.verifyParticipant(conversationId, socket.user.id);
        const room = `conversation:${conversationId}`;
        socket.join(room);
        socket.join(String(conversationId));
        console.log(`💬 Socket ${socket.id} authorized & joined room: ${room}`);
        socket.emit('conversation:joined', { conversationId });
      } catch (err) {
        console.warn(`⛔ Unauthorized conversation join attempt by User #${socket.user?.id} to Room [${conversationId}]`);
        socket.emit('error', { message: 'Access denied. You are not a participant in this conversation.' });
      }
    });

    // Leave Conversation Room
    socket.on('leave_conversation', ({ conversationId }) => {
      socket.leave(`conversation:${conversationId}`);
      socket.leave(String(conversationId));
      console.log(`🚪 Socket ${socket.id} left conversation: ${conversationId}`);
    });

    // =========================================================================
    // REAL-TIME CHAT & MESSAGING PROTOCOL
    // =========================================================================

    // Handle incoming chat message (Client -> Server)
    socket.on('chat:send_message', async (payload, ackCallback) => {
      try {
        const { dealId, conversationId, text, message, receiverId, offerAmount, isOffer } = payload || {};
        const content = (text || message || '').trim();

        if (!content && offerAmount === undefined) {
          throw new Error('Message content or offer amount is required.');
        }

        if (content.length > 5000) {
          throw new Error('Message length exceeds limit of 5000 characters.');
        }

        const chatService = require('../services/chatService');
        let targetConvId = conversationId;

        // If dealId provided and no conversationId, resolve or create conversation
        if (!targetConvId && dealId) {
          const dealService = require('../services/dealService');
          const deal = await dealService.getDealById(dealId, socket.user);
          const otherUserId = String(deal.buyer_id) === String(socket.user.id) ? deal.manufacturer_id : deal.buyer_id;
          if (otherUserId) {
            targetConvId = await chatService.createOrGetConversation(socket.user.id, otherUserId);
          }
        }

        if (!targetConvId) {
          throw new Error('Valid conversationId or dealId required to send message.');
        }

        // Persist message to PostgreSQL via chatService (deriving sender from socket.user.id)
        const savedMessage = await chatService.sendMessage(targetConvId, socket.user, {
          message: content,
          receiverId: receiverId || null,
          offerAmount: offerAmount ? parseFloat(offerAmount) : undefined,
          isOffer: Boolean(isOffer || offerAmount),
        });

        const chatPayload = {
          messageId: savedMessage.id,
          id: savedMessage.id,
          dealId: dealId || null,
          conversationId: targetConvId,
          senderId: socket.user.id,
          senderName: savedMessage.senderName,
          text: savedMessage.content,
          content: savedMessage.content,
          message: savedMessage.content,
          timestamp: savedMessage.timestamp,
          isOffer: savedMessage.isOffer || false,
          offerAmount: savedMessage.offerAmount || null,
        };

        // Broadcast to deal room if dealId present
        if (dealId) {
          io.to(`deal:${dealId}`).emit('chat:message_received', chatPayload);
        }
        io.to(`conversation:${targetConvId}`).emit('chat:message_received', chatPayload);
        io.to(String(targetConvId)).emit('chat:message_received', chatPayload);

        if (typeof ackCallback === 'function') {
          ackCallback({ status: 'success', data: savedMessage });
        }
      } catch (err) {
        console.error('❌ [chat:send_message] Error:', err.message);
        socket.emit('error', { message: err.message || 'Unable to send message.' });
        if (typeof ackCallback === 'function') {
          ackCallback({ status: 'error', message: err.message });
        }
      }
    });

    // Handle Typing Indicator (Client -> Server -> Room)
    socket.on('chat:typing', ({ dealId, conversationId, isTyping }) => {
      const typingPayload = {
        dealId: dealId || null,
        conversationId: conversationId || null,
        userId: socket.user.id,
        isTyping: Boolean(isTyping),
      };

      if (dealId) {
        socket.to(`deal:${dealId}`).emit('chat:typing', typingPayload);
      }
      if (conversationId) {
        socket.to(`conversation:${conversationId}`).emit('chat:typing', typingPayload);
        socket.to(String(conversationId)).emit('user_typing', typingPayload);
      }
    });

    // Handle Read Receipts
    socket.on('mark_read', ({ conversationId, messageId }) => {
      const readPayload = {
        conversationId,
        messageId,
        readerId: socket.user.id,
        readAt: new Date().toISOString(),
      };
      io.to(`conversation:${conversationId}`).emit('message_read', readPayload);
      io.to(String(conversationId)).emit('message_read', readPayload);
    });

    // =========================================================================
    // PICKUP TRACKING REAL-TIME COORDINATE PROTOCOL
    // =========================================================================

    socket.on('update_pickup_location', async (data) => {
      try {
        const { dealId, latitude, longitude, speed, heading } = data || {};
        const pickupTrackingService = require('../services/pickupTrackingService');
        await pickupTrackingService.updateLocation(dealId, socket.user, { latitude, longitude, speed, heading });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('stop_pickup_tracking', async ({ dealId }) => {
      try {
        const pickupTrackingService = require('../services/pickupTrackingService');
        await pickupTrackingService.stopTracking(dealId, socket.user);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // =========================================================================
    // DISCONNECTION CLEANUP
    // =========================================================================

    socket.on('disconnect', (reason) => {
      if (userId) {
        if (userSockets.has(uidStr)) {
          const socketSet = userSockets.get(uidStr);
          socketSet.delete(socket.id);
          console.log(`❌ [Socket.IO] Disconnected: ${socket.id} (User: ${uidStr}, Reason: ${reason}, remaining tabs: ${socketSet.size})`);

          if (socketSet.size === 0) {
            userSockets.delete(uidStr);
            io.emit('user_offline', { userId, status: 'offline', timestamp: new Date() });
          }
        }
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized!');
  }
  return io;
};

module.exports = { initSocketServer, getIO, userSockets, getOnlineUserIds, isUserOnline };
