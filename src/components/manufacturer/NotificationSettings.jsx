import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Mail, Smartphone, Sparkles, FileText, Check } from 'lucide-react';

export const NotificationSettings = ({ onSave }) => {
  const [toggles, setToggles] = useState({
    emailNotifs: true,
    smsNotifs: false,
    aiMatchAlerts: true,
    buyerRequestAlerts: true,
    weeklyReports: true,
    monthlyReports: true,
  });

  const handleToggle = (key) => {
    setToggles((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (onSave) onSave('Notification settings updated');
      return next;
    });
  };

  const options = [
    { key: 'emailNotifs', label: 'Email Notifications', desc: 'Receive instant email digests for key updates', icon: Mail },
    { key: 'smsNotifs', label: 'SMS Notifications', desc: 'Get SMS alerts for urgent buyer deal requests', icon: Smartphone },
    { key: 'aiMatchAlerts', label: 'AI Match Alerts', desc: 'Instant ping when AI discovers 90%+ material matches', icon: Sparkles },
    { key: 'buyerRequestAlerts', label: 'Buyer Request Alerts', desc: 'Notifications when buyers issue formal bids', icon: Bell },
    { key: 'weeklyReports', label: 'Weekly Summary Reports', desc: 'Weekly automated performance analytics digest', icon: FileText },
    { key: 'monthlyReports', label: 'Monthly ESG Audits', desc: 'Monthly downloadable sustainability audit notifications', icon: FileText },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
    >
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Notification Settings</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Customize real-time communication preferences & alerts</p>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {options.map((opt) => {
          const IconComp = opt.icon;
          const isChecked = toggles[opt.key];

          return (
            <div key={opt.key} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                  <IconComp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{opt.label}</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">{opt.desc}</p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                onClick={() => handleToggle(opt.key)}
                className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-1 ${
                  isChecked ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    isChecked ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default NotificationSettings;
