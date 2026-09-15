import React from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  ShoppingBag,
  Handshake,
  CheckCircle2,
  Sparkles,
  Leaf,
  FileText,
  AlertTriangle,
  ShieldCheck,
  Clock,
  Check,
  Trash2,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

// Icon Map for all 9 Notification Types
const typeIconMap = {
  'Material Uploaded': Package,
  'Buyer Request': ShoppingBag,
  'Deal Created': Handshake,
  'Deal Completed': CheckCircle2,
  'Deal Payment': Handshake,
  'Pickup Scheduled': Package,
  'AI Recommendation': Sparkles,
  'Carbon Report': Leaf,
  'ESG Report': FileText,
  'System Alert': AlertTriangle,
  'Admin Notice': ShieldCheck,
};

// Colors Map for icons
const typeColorMap = {
  'Material Uploaded': 'bg-teal-100 text-teal-700 dark:bg-teal-950/80 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  'Buyer Request': 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  'Deal Created': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  'Deal Completed': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  'Deal Payment': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  'Pickup Scheduled': 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  'AI Recommendation': 'bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  'Carbon Report': 'bg-green-100 text-green-700 dark:bg-green-950/80 dark:text-green-400 border-green-200 dark:border-green-800',
  'ESG Report': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
  'System Alert': 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  'Admin Notice': 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 border-amber-200 dark:border-amber-800',
};

// Priority badge styles
const priorityBadgeMap = {
  'High Priority': 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800 font-extrabold animate-pulse',
  High: 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  Low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700',
  Normal: 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border-blue-200 dark:border-blue-800',
};

// Action button text mapping per notification type
const actionLabelMap = {
  'Material Uploaded': 'View Listing',
  'Buyer Request': 'Review Request',
  'Deal Created': 'View Deal Telemetry',
  'Deal Completed': 'View Escrow Invoice',
  'Deal Payment': 'Review Payment',
  'Pickup Scheduled': 'Track Pickup',
  'AI Recommendation': 'Apply AI Match',
  'Carbon Report': 'Download Report',
  'ESG Report': 'View Scorecard',
  'System Alert': 'System Details',
  'Admin Notice': 'View Certificate',
};

export const NotificationCard = ({
  notification,
  onToggleRead,
  onDelete,
  onActionClick,
}) => {
  const IconComponent = typeIconMap[notification.type] || Package;
  const iconStyle = typeColorMap[notification.type] || typeColorMap['Material Uploaded'];
  const actionLabel = actionLabelMap[notification.type] || 'View Details';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`group relative p-5 rounded-3xl border transition-all duration-300 ${
        !notification.unread
          ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700'
          : 'bg-gradient-to-r from-emerald-50/70 via-white to-white dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 border-emerald-200 dark:border-emerald-800/80 shadow-md shadow-emerald-500/5'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Type Icon & Unread Dot */}
        <div className="relative flex-shrink-0">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-xs ${iconStyle}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          {notification.unread && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900 animate-pulse" />
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={`text-sm font-extrabold ${notification.unread ? 'text-slate-900 dark:text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                {notification.title}
              </h4>
              <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${priorityBadgeMap[notification.priority] || priorityBadgeMap.Normal}`}>
                {notification.priority}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                {notification.type}
              </span>
            </div>

            <div className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>{notification.timestamp}</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3 font-medium">
            {notification.description || notification.message}
          </p>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
            {/* Custom CTA Button */}
            <button
              onClick={() => onActionClick && onActionClick(notification)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white dark:text-slate-950 text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
            >
              <span>{actionLabel}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {/* Controls */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onToggleRead(notification)}
                className={`p-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  notification.unread
                    ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={notification.unread ? 'Mark as Read' : 'Mark as Unread'}
              >
                <Check className={`w-4 h-4 ${!notification.unread ? 'text-emerald-500' : ''}`} />
                <span className="hidden sm:inline">{notification.unread ? 'Mark Read' : 'Mark Unread'}</span>
              </button>

              <button
                onClick={() => onDelete(notification.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                title="Delete notification"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default NotificationCard;
