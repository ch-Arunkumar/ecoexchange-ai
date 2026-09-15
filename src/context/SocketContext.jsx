import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

const SocketContext = createContext(null);

// Module-level persistent singleton references
let globalSocket = null;
let globalSocketUserId = null;
let disconnectTimer = null;

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // 'connected' | 'reconnecting' | 'disconnected'
  const [onlineUsers, setOnlineUsers] = useState([]);
  const socketRef = useRef(null);

  // Derive a stable user identifier to avoid re-running the effect
  // when the user object reference changes but the user hasn't actually changed.
  const userId = user?.id ?? null;

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    if (disconnectTimer) {
      clearTimeout(disconnectTimer);
      disconnectTimer = null;
    }

    // No authenticated user — tear down any existing connection immediately
    if (!userId || !token) {
      if (globalSocket) {
        console.log('🔌 Disconnecting socket due to user logout');
        globalSocket.disconnect();
        globalSocket = null;
        globalSocketUserId = null;
        socketRef.current = null;
        setSocket(null);
        setConnectionStatus('disconnected');
      }
      return;
    }

    // If we already have an active or connecting socket for this exact user, reuse it!
    if (globalSocket && globalSocketUserId === userId && !globalSocket.disconnected) {
      socketRef.current = globalSocket;
      setSocket(globalSocket);
      setConnectionStatus(globalSocket.connected ? 'connected' : 'connecting');
      return;
    }

    // If user changed or socket was disconnected, close previous
    if (globalSocket) {
      globalSocket.disconnect();
      globalSocket = null;
      globalSocketUserId = null;
    }

    // Initialize single socket connection
    console.log('⚡ Initializing Socket.IO connection for user:', user?.email || userId);
    const newSocket = io(SOCKET_URL, {
      auth: { token: token },
      extraHeaders: { Authorization: `Bearer ${token}` },
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    globalSocket = newSocket;
    globalSocketUserId = userId;
    socketRef.current = newSocket;
    setSocket(newSocket);
    setConnectionStatus('connecting');

    newSocket.on('connect', () => {
      console.log('🟢 [Socket.IO] Connected successfully with ID:', newSocket.id);
      setConnectionStatus('connected');
      newSocket.emit('get_online_users');
    });

    newSocket.on('disconnect', (reason) => {
      console.log('🔴 [Socket.IO] Disconnected. Reason:', reason);
      if (reason === 'io server disconnect') {
        // The server forcefully closed the socket, reconnect manually
        newSocket.connect();
      }
      setConnectionStatus('disconnected');
    });

    newSocket.on('connect_error', (err) => {
      console.warn('⚠️ [Socket.IO] Connection error:', err.message);
      setConnectionStatus('reconnecting');
    });

    newSocket.io.on('reconnect_attempt', () => {
      setConnectionStatus('reconnecting');
    });

    newSocket.io.on('reconnect', () => {
      console.log('🟢 [Socket.IO] Reconnected successfully');
      setConnectionStatus('connected');
      newSocket.emit('get_online_users');
    });

    newSocket.io.on('reconnect_failed', () => {
      console.error('❌ [Socket.IO] Reconnection failed after max attempts');
      setConnectionStatus('disconnected');
    });

    newSocket.on('online_users_list', (data) => {
      if (data?.onlineUserIds) {
        setOnlineUsers(data.onlineUserIds.map(String));
      }
    });

    newSocket.on('user_online', ({ userId: uid }) => {
      if (uid) {
        setOnlineUsers((prev) => Array.from(new Set([...prev, String(uid)])));
      }
    });

    newSocket.on('user_offline', ({ userId: uid }) => {
      if (uid) {
        setOnlineUsers((prev) => prev.filter((id) => id !== String(uid)));
      }
    });

    return () => {
      // In React StrictMode or quick route unmounts, debounce the disconnect
      // so remounting within 250ms reuses the existing connection without flapping
      disconnectTimer = setTimeout(() => {
        if (globalSocket) {
          globalSocket.disconnect();
          globalSocket = null;
          globalSocketUserId = null;
          if (socketRef.current) {
            socketRef.current = null;
          }
          setSocket(null);
          setConnectionStatus('disconnected');
        }
      }, 250);
    };
  }, [userId]);

  // Safe helper to join deal room
  const joinDeal = useCallback((dealId) => {
    if (socketRef.current && socketRef.current.connected && dealId) {
      socketRef.current.emit('join_deal', { dealId });
    }
  }, []);

  // Safe helper to leave deal room
  const leaveDeal = useCallback((dealId) => {
    if (socketRef.current && dealId) {
      socketRef.current.emit('leave_deal', { dealId });
    }
  }, []);

  // Safe helper to join conversation room
  const joinConversation = useCallback((conversationId) => {
    if (socketRef.current && socketRef.current.connected && conversationId) {
      socketRef.current.emit('join_conversation', { conversationId });
    }
  }, []);

  // Safe helper to leave conversation room
  const leaveConversation = useCallback((conversationId) => {
    if (socketRef.current && conversationId) {
      socketRef.current.emit('leave_conversation', { conversationId });
    }
  }, []);

  // Helper to send chat message
  const sendMessage = useCallback((payload) => {
    return new Promise((resolve, reject) => {
      if (!socketRef.current || !socketRef.current.connected) {
        return reject(new Error('Socket is offline.'));
      }
      socketRef.current.emit('chat:send_message', payload, (ack) => {
        if (ack?.status === 'success') {
          resolve(ack.data);
        } else {
          reject(new Error(ack?.message || 'Failed to send message via socket.'));
        }
      });
    });
  }, []);

  // Helper to emit typing
  const sendTyping = useCallback((dealId, conversationId, isTyping) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('chat:typing', { dealId, conversationId, isTyping });
    }
  }, []);

  const value = {
    socket,
    connectionStatus,
    isConnected: connectionStatus === 'connected',
    isReconnecting: connectionStatus === 'reconnecting',
    isOffline: connectionStatus === 'disconnected',
    onlineUsers,
    joinDeal,
    leaveDeal,
    joinConversation,
    leaveConversation,
    sendMessage,
    sendTyping,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketProvider;
