import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  Trash2,
  Filter,
  Search,
  Sparkles,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { NotificationCard } from '@/components/notifications/NotificationCard';
import { NotificationFilter } from '@/components/notifications/NotificationFilter';
import { EmptyNotifications } from '@/components/notifications/EmptyNotifications';
import { useSocket } from '@/context/SocketContext';
import { notificationService } from '@/services/notificationService';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const formatNotificationType = (type = '') => {
  const t = String(type).toUpperCase();
  if (t === 'PICKUP_SCHEDULED') return 'Pickup Scheduled';
  if (t === 'DEAL_CREATED') return 'Deal Created';
  if (t === 'DEAL_PAYMENT') return 'Deal Payment';
  if (t === 'REQUEST' || t === 'BUYER_REQUEST') return 'Buyer Request';
  if (t === 'MATERIAL_UPLOADED') return 'Material Uploaded';
  if (t.includes('AI')) return 'AI Recommendation';
  if (t.includes('CARBON')) return 'Carbon Report';
  if (t.includes('ESG')) return 'ESG Report';
  if (t.includes('SYSTEM')) return 'System Alert';
  if (t.includes('ADMIN')) return 'Admin Notice';
  return type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

const isCategoryMatch = (item, filter) => {
  const t = String(item.type || '').toUpperCase();
  const raw = String(item.rawType || '').toUpperCase();
  const title = String(item.title || '').toUpperCase();
  const desc = String(item.description || item.message || '').toUpperCase();
  const combined = `${t} ${raw} ${title} ${desc}`;

  if (filter === 'All') return true;
  if (filter === 'Unread') return Boolean(item.unread);
  if (filter === 'Read') return !item.unread;
  if (filter === 'High Priority') return item.priority === 'High Priority' || item.priority === 'High';
  if (filter === 'AI') return combined.includes('AI') || combined.includes('RECOMMENDATION') || combined.includes('MATCH');
  if (filter === 'Deals') {
    return (
      combined.includes('DEAL') ||
      combined.includes('PICKUP') ||
      combined.includes('PAYMENT') ||
      combined.includes('REQUEST') ||
      combined.includes('ORDER')
    );
  }
  if (filter === 'System') {
    return (
      combined.includes('SYSTEM') ||
      combined.includes('ADMIN') ||
      combined.includes('REPORT') ||
      combined.includes('ALERT') ||
      combined.includes('CARBON') ||
      combined.includes('ESG')
    );
  }
  return true;
};

export const NotificationCenter = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const mapApiNotification = (n) => {
    const rawType = String(n.type || 'System Alert');
    return {
      id: String(n.id || `n_${Date.now()}`),
      title: n.title || 'System Notification',
      description: n.message || n.description || '',
      message: n.message || n.description || '',
      type: formatNotificationType(rawType),
      rawType: rawType,
      unread: n.unread !== undefined ? n.unread : (n.is_read === undefined ? true : !n.is_read),
      timestamp: n.timestamp || (n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'),
      priority: n.priority || 'Normal',
      actionUrl: n.actionUrl || null,
      entityId: n.entityId || null,
      entityType: n.entityType || null,
    };
  };

  const fetchNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await notificationService.getNotifications();
      const rawData = res.data?.list || res.list || res.data || res || [];
      const mapped = Array.isArray(rawData) ? rawData.map(mapApiNotification) : [];
      setNotifications(mapped);
    } catch (err) {
      console.error('Failed to load notifications:', err);
      setError(typeof err === 'string' ? err : 'Failed to fetch notifications from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const { socket } = useSocket() || {};

  // Socket.IO Real-time Notifications Listener
  useEffect(() => {
    if (!socket) return;

    const handleNotificationCreated = (newNotif) => {
      const formatted = mapApiNotification(newNotif);
      setNotifications((prev) => {
        if (prev.some((n) => String(n.id) === String(formatted.id))) return prev;
        return [formatted, ...prev];
      });
    };

    const handleGlobalNotification = (globalNotif) => {
      const formatted = mapApiNotification(globalNotif);
      setNotifications((prev) => {
        if (prev.some((n) => String(n.id) === String(formatted.id))) return prev;
        return [formatted, ...prev];
      });
    };

    socket.on('notification_created', handleNotificationCreated);
    socket.on('global_notification', handleGlobalNotification);

    return () => {
      socket.off('notification_created', handleNotificationCreated);
      socket.off('global_notification', handleGlobalNotification);
    };
  }, [socket]);

  // Filter & Search Logic
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (!isCategoryMatch(item, activeFilter)) return false;

      // Search check
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (item.title || '').toLowerCase().includes(q);
        const matchDesc = (item.description || item.message || '').toLowerCase().includes(q);
        const matchType = (item.type || '').toLowerCase().includes(q);
        return matchTitle || matchDesc || matchType;
      }

      return true;
    });
  }, [notifications, activeFilter, searchQuery]);

  // Reset pagination on filter or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchQuery, itemsPerPage]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage) || 1;
  const paginatedNotifications = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredNotifications.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredNotifications, currentPage, itemsPerPage]);

  // Action handlers
  const handleToggleRead = async (notifOrId) => {
    const notif = typeof notifOrId === 'object' ? notifOrId : notifications.find((n) => String(n.id) === String(notifOrId));
    if (!notif) return;
    const targetUnread = !notif.unread;

    // Optimistic UI update
    setNotifications((prev) =>
      prev.map((n) => (String(n.id) === String(notif.id) ? { ...n, unread: targetUnread, is_read: !targetUnread } : n))
    );

    try {
      if (targetUnread) {
        await notificationService.markUnread(notif.id);
      } else {
        await notificationService.markRead(notif.id);
      }
    } catch (err) {
      console.warn('Notice updating notification read state:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false, is_read: true })));
      await notificationService.markAllRead();
    } catch (err) {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false, is_read: true })));
    }
  };

  const handleDelete = async (id) => {
    try {
      setNotifications((prev) => prev.filter((n) => String(n.id) !== String(id)));
      await notificationService.deleteNotification(id);
    } catch (err) {
      setNotifications((prev) => prev.filter((n) => String(n.id) !== String(id)));
    }
  };

  const handleDeleteAllRead = async () => {
    const toDelete = notifications.filter((n) => !n.unread);
    setNotifications((prev) => prev.filter((n) => n.unread));
    try {
      await notificationService.clearAllRead();
    } catch (err) {
      toDelete.forEach((n) => notificationService.deleteNotification(n.id).catch(() => {}));
    }
  };

  const handleActionClick = async (notif) => {
    try {
      await notificationService.markRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (String(n.id) === String(notif.id) ? { ...n, unread: false, is_read: true } : n))
      );
    } catch (e) {}

    const type = `${notif.type || ''} ${notif.rawType || ''}`.toUpperCase();
    const role = (user?.role || '').toLowerCase();
    const text = `${notif.title || ''} ${notif.description || notif.message || ''}`.toUpperCase();

    // Check if a deal number (e.g. DEAL-2026-3567) exists in text
    const dealMatch = (notif.description || notif.message || '').match(/DEAL-\d{4}-\d+/i);
    const dealNumber = dealMatch ? dealMatch[0] : null;

    if (type.includes('DEAL') || type.includes('PAYMENT') || type.includes('PICKUP') || text.includes('DEAL') || text.includes('PICKUP')) {
      if (dealNumber) {
        navigate(`/deals?search=${encodeURIComponent(dealNumber)}`);
      } else {
        navigate('/deals');
      }
    } else if (type.includes('REQUEST') || text.includes('REQUEST')) {
      if (role === 'buyer') {
        navigate('/buyer/purchase-requests');
      } else {
        navigate('/manufacturer/buyer-requests');
      }
    } else if (type.includes('MATERIAL') || text.includes('MATERIAL') || text.includes('LISTING')) {
      if (role === 'buyer') {
        navigate('/buyer/marketplace');
      } else {
        navigate('/manufacturer/listings');
      }
    } else if (type.includes('AI') || type.includes('MATCH')) {
      navigate(role === 'buyer' ? '/buyer/ai-recommendations' : '/manufacturer/ai-recommendations');
    } else if (notif.actionUrl && notif.actionUrl !== '/notifications') {
      navigate(notif.actionUrl);
    } else {
      navigate(role === 'buyer' ? '/buyer/dashboard' : '/manufacturer/dashboard');
    }
  };

  // Counts dictionary for sidebar filters
  const counts = useMemo(() => {
    return {
      All: notifications.length,
      Unread: notifications.filter((n) => isCategoryMatch(n, 'Unread')).length,
      Read: notifications.filter((n) => isCategoryMatch(n, 'Read')).length,
      'High Priority': notifications.filter((n) => isCategoryMatch(n, 'High Priority')).length,
      AI: notifications.filter((n) => isCategoryMatch(n, 'AI')).length,
      Deals: notifications.filter((n) => isCategoryMatch(n, 'Deals')).length,
      System: notifications.filter((n) => isCategoryMatch(n, 'System')).length,
    };
  }, [notifications]);

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>Real-Time Notification Center | EcoExchange AI</title>
      </Helmet>

      {/* HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden transition-colors">
        <div className="space-y-2 max-w-2xl z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
            <Bell className="w-3.5 h-3.5" />
            <span>Socket.IO Live Event Stream Active</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Notification Center
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
            Manage real-time alerts for material uploads, buyer requests, deal completion, AI matches, and carbon reports.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 z-10">
          <button
            onClick={fetchNotifications}
            className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl transition-all flex items-center gap-1.5"
            title="Refresh Feed"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl transition-all shadow-md flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>

          <button
            onClick={handleDeleteAllRead}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-2xl transition-all flex items-center gap-1.5 border border-slate-200 dark:border-slate-700"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Read</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchNotifications} className="ml-auto underline hover:text-rose-900">Retry</button>
        </div>
      )}

      {/* SEARCH AND CONTROL BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-colors">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notifications by keyword or type..."
            className="w-full pl-10 pr-8 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Per page selector */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 w-full sm:w-auto justify-end">
          <span>Show:</span>
          {[5, 10, 20].map((num) => (
            <button
              key={num}
              onClick={() => setItemsPerPage(num)}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                itemsPerPage === num
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {num}
            </button>
          ))}
          <span>per page</span>
        </div>
      </div>

      {/* MAIN CONTENT GRID (Sidebar + Notifications Feed) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT SIDEBAR: FILTERS */}
        <div className="lg:col-span-3 space-y-6">
          <NotificationFilter
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            counts={counts}
          />
        </div>

        {/* CENTER FEED: NOTIFICATION LIST */}
        <div className="lg:col-span-9 space-y-4">
          {/* Feed Sub-Header */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Showing {filteredNotifications.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} -{' '}
              {Math.min(currentPage * itemsPerPage, filteredNotifications.length)} of {filteredNotifications.length} Notifications
            </span>
            {activeFilter !== 'All' && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Filter: {activeFilter}
              </span>
            )}
          </div>

          {/* LOADING SKELETON */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 animate-pulse">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                      <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded w-2/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredNotifications.length === 0 ? (
            /* EMPTY STATE */
            <EmptyNotifications
              onResetFilter={() => {
                setActiveFilter('All');
                setSearchQuery('');
              }}
            />
          ) : (
            /* NOTIFICATION CARDS LIST */
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {paginatedNotifications.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onToggleRead={handleToggleRead}
                    onDelete={handleDelete}
                    onActionClick={handleActionClick}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* PAGINATION CONTROLS */}
          {filteredNotifications.length > 0 && totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-8 h-8 rounded-xl text-xs font-extrabold transition-all ${
                      currentPage === pageNum
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
