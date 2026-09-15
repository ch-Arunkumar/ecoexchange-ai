import React from 'react';
import { motion } from 'framer-motion';
import { BellOff, ArrowLeft, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const EmptyNotifications = ({ onResetFilter }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-5"
    >
      {/* Decorative Icon Graphic */}
      <div className="relative">
        <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-inner">
          <BellOff className="w-10 h-10" />
        </div>
        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
      </div>

      <div className="max-w-md space-y-2">
        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
          No Notifications Found
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          You're all caught up! There are currently no active alerts or events matching your selected filter.
        </p>
      </div>

      <div className="flex items-center gap-3 pt-2">
        {onResetFilter && (
          <button
            onClick={onResetFilter}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Show All Notifications</span>
          </button>
        )}

        <button
          onClick={() => navigate('/manufacturer/dashboard')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-extrabold transition-all shadow-md shadow-emerald-500/20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </motion.div>
  );
};

export default EmptyNotifications;
