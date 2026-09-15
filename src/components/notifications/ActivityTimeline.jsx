import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  FileCheck,
  Building2,
  ShieldAlert,
  ArrowUpRight,
  Send,
  Bell,
  Loader2,
} from 'lucide-react';
import { notificationService } from '@/services/notificationService';

export const ActivityTimeline = () => {
  const [timelineData, setTimelineData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getNotifications();
      const rawList = res.data || res || [];
      if (Array.isArray(rawList) && rawList.length > 0) {
        const events = rawList.map((n) => ({
          id: `act_${n.id}`,
          title: n.title || 'System Notification',
          time: n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
          description: n.description || n.message || 'Notification recorded by platform.',
          icon: n.type === 'Deal' ? CheckCircle2 : n.type === 'Match' ? Sparkles : Bell,
          iconBg: n.type === 'Deal' ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400' : 'bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400',
          badge: n.type || 'Activity',
        }));

        setTimelineData([
          {
            group: 'Recent Activity Stream',
            events,
          },
        ]);
      } else {
        setTimelineData([]);
      }
    } catch (err) {
      setTimelineData([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-500" />
          Activity Timeline
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Live Stream
        </span>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="py-8 text-center text-slate-400 flex items-center justify-center gap-2 text-xs font-bold">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading activity logs...</span>
          </div>
        ) : timelineData.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs font-bold">
            No activity logged yet.
          </div>
        ) : (
          timelineData.map((group, gIdx) => (
          <div key={group.group} className="space-y-3">
            <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {group.group}
            </h4>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200/80 dark:before:bg-slate-800">
              {group.events.map((evt, eIdx) => {
                const IconComponent = evt.icon;
                return (
                  <motion.div
                    key={evt.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (gIdx * 3 + eIdx) * 0.05 }}
                    className="relative group"
                  >
                    {/* Node Dot Icon */}
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-slate-900 ${evt.iconBg}`}
                    >
                      <IconComponent className="w-3 h-3" />
                    </div>

                    <div className="bg-slate-50/80 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 border border-slate-200/60 dark:border-slate-800 p-3 rounded-2xl transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {evt.title}
                        </span>
                        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          {evt.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                        {evt.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300">
                          {evt.badge}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )))}
      </div>
    </div>
  );
};

export default ActivityTimeline;
