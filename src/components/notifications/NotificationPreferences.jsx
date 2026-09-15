import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Smartphone,
  MessageSquareCode,
  Sparkles,
  FileText,
  Shield,
  DollarSign,
  Wrench,
  Check,
  Save,
} from 'lucide-react';

const preferenceItems = [
  {
    id: 'emailNotifications',
    title: 'Email Notifications',
    description: 'Receive real-time email alerts for high-priority platform events.',
    icon: Mail,
    category: 'Channels',
  },
  {
    id: 'pushNotifications',
    title: 'Push Notifications',
    description: 'Instant desktop and mobile push notifications for active bids.',
    icon: Smartphone,
    category: 'Channels',
  },
  {
    id: 'smsNotifications',
    title: 'SMS Notifications',
    description: 'Receive urgent escrow and high-value deal status updates via SMS.',
    icon: MessageSquareCode,
    category: 'Channels',
  },
  {
    id: 'aiMatchAlerts',
    title: 'AI Match Alerts',
    description: 'Get notified instantly when EcoExchange AI discovers a >90% match.',
    icon: Sparkles,
    category: 'Alert Types',
  },
  {
    id: 'weeklyReports',
    title: 'Weekly Reports',
    description: 'Automated executive summary of circular economy metrics and trade volume.',
    icon: FileText,
    category: 'Alert Types',
  },
  {
    id: 'securityAlerts',
    title: 'Security Alerts',
    description: 'Critical notifications about login attempts, password changes, and IP changes.',
    icon: Shield,
    category: 'Security',
  },
  {
    id: 'dealUpdates',
    title: 'Deal Updates',
    description: 'Milestone notifications for escrow payments, shipments, and buyer approvals.',
    icon: DollarSign,
    category: 'Alert Types',
  },
  {
    id: 'systemMaintenance',
    title: 'System Maintenance Alerts',
    description: 'Scheduled maintenance windows and API version update notifications.',
    icon: Wrench,
    category: 'System',
  },
];

export const NotificationPreferences = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    aiMatchAlerts: true,
    weeklyReports: true,
    securityAlerts: true,
    dealUpdates: true,
    systemMaintenance: false,
  });

  const [saved, setSaved] = useState(false);

  const toggleSetting = (id) => {
    setSettings((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Notification Preferences
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Customize how and when you receive activity alerts and platform updates.
          </p>
        </div>

        <button
          onClick={handleSave}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm ${
            saved
              ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
              : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400'
          }`}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              <span>Preferences Saved!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Preferences</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {preferenceItems.map((item) => {
          const Icon = item.icon;
          const isChecked = settings[item.id];

          return (
            <div
              key={item.id}
              onClick={() => toggleSetting(item.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                isChecked
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                  : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    isChecked
                      ? 'bg-emerald-500 text-white dark:bg-emerald-400 dark:text-slate-950'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h4>
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Animated Toggle Switch */}
              <div
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${
                  isChecked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-md ring-0 ${
                    isChecked ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NotificationPreferences;
