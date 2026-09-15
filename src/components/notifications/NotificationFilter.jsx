import React from 'react';
import {
  Inbox,
  BellRing,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  Handshake,
  ShieldAlert,
} from 'lucide-react';

export const FILTER_ITEMS = [
  { id: 'All', label: 'All Notifications', icon: Inbox, color: 'text-slate-600 dark:text-slate-300' },
  { id: 'Unread', label: 'Unread Only', icon: BellRing, color: 'text-emerald-600 dark:text-emerald-400' },
  { id: 'Read', label: 'Read Notifications', icon: CheckCircle, color: 'text-slate-500 dark:text-slate-400' },
  { id: 'High Priority', label: 'High Priority', icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400' },
  { id: 'AI', label: 'AI Recommendations', icon: Sparkles, color: 'text-purple-600 dark:text-purple-400' },
  { id: 'Deals', label: 'Deals & Requests', icon: Handshake, color: 'text-blue-600 dark:text-blue-400' },
  { id: 'System', label: 'System & Reports', icon: ShieldAlert, color: 'text-amber-600 dark:text-amber-400' },
];

export const NotificationFilter = ({ activeFilter, onSelectFilter, counts = {} }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4 transition-colors">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Notification Filters
        </h3>
        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {counts.All || 0} Total
        </span>
      </div>

      <nav className="space-y-1">
        {FILTER_ITEMS.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeFilter === item.id;
          const count = counts[item.id] || 0;

          return (
            <button
              key={item.id}
              onClick={() => onSelectFilter(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <IconComponent
                  className={`w-4 h-4 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : item.color}`}
                />
                <span>{item.label}</span>
              </div>

              {count > 0 && (
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-emerald-600 text-white dark:bg-emerald-400 dark:text-slate-950'
                      : item.id === 'Unread'
                      ? 'bg-emerald-500 text-white font-black'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default NotificationFilter;
