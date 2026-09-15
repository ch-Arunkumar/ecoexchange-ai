import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '@/context/SocketContext';
import { notificationService } from '@/services/notificationService';

export const useRealtimeNotifications = () => {
  const { socket, isConnected } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await notificationService.getNotifications();
      const list = Array.isArray(res.data?.list)
        ? res.data.list
        : Array.isArray(res.data)
        ? res.data
        : [];
      const count = res.data?.unreadCount !== undefined
        ? res.data.unreadCount
        : list.filter((n) => !n.is_read && n.unread !== false).length;

      setNotifications(list);
      setUnreadCount(count);
    } catch (err) {
      console.warn('Notification fetch warning:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load & fallback REST polling when offline
  useEffect(() => {
    fetchNotifications();

    let pollInterval = null;
    if (!isConnected) {
      // Offline fallback: Poll every 30 seconds
      pollInterval = setInterval(() => {
        fetchNotifications();
      }, 30000);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [fetchNotifications, isConnected]);

  // Real-time event listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notification) => {
      setNotifications((prev) => {
        const id = notification.id || `notif_${Date.now()}`;
        if (prev.some((n) => String(n.id) === String(id))) return prev;
        return [{ ...notification, id, is_read: false }, ...prev];
      });
      setUnreadCount((prev) => prev + 1);
    };

    const handleMatchDetected = (match) => {
      const matchNotification = {
        id: match.matchId || `match_${Date.now()}`,
        title: `AI Match Alert (${match.score}% Score)`,
        description: `New high-compatibility material match detected for ${match.materialName || 'feedstock'}.`,
        type: 'MATCH',
        priority: 'High',
        data: match,
        is_read: false,
        created_at: match.timestamp || new Date().toISOString(),
      };
      handleNewNotification(matchNotification);
    };

    socket.on('notification_created', handleNewNotification);
    socket.on('match:detected', handleMatchDetected);
    socket.on('global_notification', handleNewNotification);
    socket.on('request:status-updated', () => fetchNotifications());

    return () => {
      socket.off('notification_created', handleNewNotification);
      socket.off('match:detected', handleMatchDetected);
      socket.off('global_notification', handleNewNotification);
      socket.off('request:status-updated');
    };
  }, [socket, fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      setNotifications((prev) =>
        prev.map((n) => (String(n.id) === String(id) ? { ...n, is_read: true, unread: false } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      await notificationService.markAsRead(id);
    } catch (e) {
      fetchNotifications();
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true, unread: false })));
      setUnreadCount(0);
      await notificationService.markAllAsRead();
    } catch (e) {
      fetchNotifications();
    }
  };

  return {
    notifications,
    unreadCount,
    loading,
    refresh: fetchNotifications,
    markAsRead,
    markAllAsRead,
  };
};

export default useRealtimeNotifications;
