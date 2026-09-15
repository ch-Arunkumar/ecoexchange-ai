import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, Sliders, Mail, Bell, Sparkles, CheckCircle2 } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';

export const ThemePreferences = ({ onSave }) => {
  const { theme, setTheme } = useTheme();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('eco_notif_prefs');
      return saved ? JSON.parse(saved) : { email: true, inApp: true, aiMatch: true };
    } catch (e) {
      return { email: true, inApp: true, aiMatch: true };
    }
  });

  const handleToggle = (key) => {
    setNotifications((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('eco_notif_prefs', JSON.stringify(next));
      } catch (e) {}
      if (onSave) onSave('Notification preferences updated');
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-8 transition-colors"
    >
      {/* SECTION 1: THEME CONFIGURATION */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Theme & Interface Mode
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose your preferred color theme for high-contrast visibility and comfortable navigation
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          <div className="space-y-2 sm:col-span-2">
            <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold block">
              Color Theme Appearance
            </label>
            <div className="grid grid-cols-3 gap-3 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl max-w-md">
              {[
                { key: 'light', label: 'Light Mode', icon: Sun },
                { key: 'dark', label: 'Dark Mode', icon: Moon },
              ].map((t) => {
                const IconComp = t.icon;
                const isActive = theme === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setTheme(t.key);
                      if (onSave) onSave(`Switched to ${t.label}`);
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: NOTIFICATION PREFERENCES */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Notification Channels
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure how and when EcoExchange AI delivers alerts, deal bids, and updates
          </p>
        </div>

        <div className="space-y-3">
          {/* Email notifications */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Email Notifications</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Receive deal status updates and important system alerts in your inbox</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleToggle('email')}
              className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-1 ${
                notifications.email ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  notifications.email ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* In-app notifications */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">In-App Live Alerts</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Real-time socket audio pings & popup badges inside the platform dashboard</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleToggle('inApp')}
              className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-1 ${
                notifications.inApp ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  notifications.inApp ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* AI matching alerts */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">AI Match & Deal Recommendations</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Instant alert when the Neural Engine computes high circular compatibility</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleToggle('aiMatch')}
              className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-1 ${
                notifications.aiMatch ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  notifications.aiMatch ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ThemePreferences;
