import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Sparkles, ShoppingBag, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import { notificationService } from '@/services/notificationService';
import { useNavigate } from 'react-router-dom';

export const NotificationPanel = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPanelNotifications();
  }, []);

  const fetchPanelNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationService.getNotifications();
      const rawData = res.data?.list || res.list || res.data || [];
      setNotifications(Array.isArray(rawData) ? rawData.slice(0, 4) : []);
    } catch (err) {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const getIconForType = (type) => {
    if (type === 'AI Recommendation' || type === 'MATCH') return Sparkles;
    if (type === 'REQUEST' || type === 'DEAL') return ShoppingBag;
    return FileText;
  };

  const getColorForType = (type) => {
    if (type === 'AI Recommendation' || type === 'MATCH') {
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-100 dark:border-emerald-900';
    }
    if (type === 'REQUEST' || type === 'DEAL') {
      return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-100 dark:border-blue-900';
    }
    return 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-100 dark:border-teal-900';
  };

  const unreadCount = notifications.filter((n) => n.unread || !n.is_read).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col h-full"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
            <Bell className="w-4 h-4" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Notifications</h2>
        </div>
        {unreadCount > 0 && (
          <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-full text-[10px] font-extrabold border border-emerald-200 dark:border-emerald-800">
            {unreadCount} New
          </span>
        )}
      </div>

      <div className="space-y-3.5 flex-1">
        {loading ? (
          <div className="py-8 flex justify-center items-center">
            <Loader2 className="w-5 h-5 text-emerald-600 animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 font-semibold">
            No unread notifications right now.
          </div>
        ) : (
          notifications.map((notif) => {
            const IconComp = getIconForType(notif.type);
            const color = getColorForType(notif.type);
            return (
              <div
                key={notif.id}
                onClick={() => navigate('/notifications')}
                className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 transition-all flex items-start gap-3 shadow-2xs group cursor-pointer"
              >
                <div className={`p-2.5 rounded-xl border ${color} flex-shrink-0 group-hover:scale-105 transition-transform`}>
                  <IconComp className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">{notif.title}</p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                    {notif.timestamp || notif.time || 'Recently'}
                  </span>
                </div>
                <CheckCircle2 className="w-4 h-4 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity self-center" />
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};

export default NotificationPanel;
