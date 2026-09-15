import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Sliders,
  Sun,
  Moon,
  Bell,
  Mail,
  Shield,
  Globe,
  Eye,
  CheckCircle2,
  AlertCircle,
  Volume2,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

export const PreferencesPage = () => {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [toast, setToast] = useState(null);

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('eco_user_preferences');
      return saved
        ? JSON.parse(saved)
        : {
            language: 'en',
            emailAlerts: true,
            dealUpdates: true,
            marketingEmails: false,
            soundAlerts: true,
            compactView: false,
            privacyPublicDirectory: true,
          };
    } catch (e) {
      return {
        language: 'en',
        emailAlerts: true,
        dealUpdates: true,
        marketingEmails: false,
        soundAlerts: true,
        compactView: false,
        privacyPublicDirectory: true,
      };
    }
  });

  const showToast = (message, isSuccess = true) => {
    setToast({ message, isSuccess });
    setTimeout(() => setToast(null), 3000);
  };

  const handleToggle = (key) => {
    setPrefs((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('eco_user_preferences', JSON.stringify(updated));
      } catch (e) {}
      showToast('Preference saved successfully');
      return updated;
    });
  };

  const handleSelectLanguage = (lang) => {
    setPrefs((prev) => {
      const updated = { ...prev, language: lang };
      try {
        localStorage.setItem('eco_user_preferences', JSON.stringify(updated));
      } catch (e) {}
      showToast(`Language switched to ${lang === 'en' ? 'English (Global)' : lang === 'hi' ? 'Hindi (हिन्दी)' : 'Telugu (తెలుగు)'}`);
      return updated;
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-4 sm:p-6 lg:p-8">
      <Helmet>
        <title>Account Preferences | EcoExchange AI</title>
        <meta name="description" content="Manage theme, language, alerts, privacy, and interface display settings." />
      </Helmet>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-2 border ${
              toast.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-800'
            }`}
          >
            {toast.isSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span className="text-xs font-bold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 text-xs font-black rounded-full border border-purple-200 dark:border-purple-800 uppercase tracking-widest flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Account Preferences
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Preferences & Interface Configuration
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Customize language, theme modes, notification delivery channels, and platform display.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SECTION 1: THEME & DISPLAY */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Sun className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Theme & Display</h3>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
              Color Theme Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setTheme('light');
                  showToast('Switched to Light Mode');
                }}
                className={`p-3 rounded-2xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Theme</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTheme('dark');
                  showToast('Switched to Dark Mode');
                }}
                className={`p-3 rounded-2xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Theme</span>
              </button>
            </div>
          </div>

          {/* Compact Table View Toggle */}
          <div className="pt-2 flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">Compact Data Density</div>
              <div className="text-[11px] text-slate-500">Render more rows per page on data tables</div>
            </div>
            <button
              onClick={() => handleToggle('compactView')}
              className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                prefs.compactView ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  prefs.compactView ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* SECTION 2: REGIONAL & LANGUAGE */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Globe className="w-5 h-5 text-blue-500" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Language & Regional</h3>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
              Default Interface Language
            </label>
            <div className="space-y-2">
              {[
                { code: 'en', label: 'English (India / Global)', native: 'English' },
                { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
                { code: 'te', label: 'Telugu', native: 'తెలుగు' },
              ].map((l) => (
                <button
                  key={l.code}
                  onClick={() => handleSelectLanguage(l.code)}
                  className={`w-full p-3 rounded-2xl border flex items-center justify-between text-xs font-bold transition-all cursor-pointer ${
                    prefs.language === l.code
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{l.label}</span>
                  <span className="text-[10px] opacity-75 font-semibold">{l.native}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 3: NOTIFICATION CHANNELS */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Bell className="w-5 h-5 text-emerald-500" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Notification Channels</h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Deal & Payment Email Alerts</div>
                  <div className="text-[11px] text-slate-500">Receive instant transactional email updates</div>
                </div>
              </div>
              <button
                onClick={() => handleToggle('emailAlerts')}
                className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  prefs.emailAlerts ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    prefs.emailAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">AI Matching Push Alerts</div>
                  <div className="text-[11px] text-slate-500">Alerts for high-compatibility circular matches</div>
                </div>
              </div>
              <button
                onClick={() => handleToggle('dealUpdates')}
                className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  prefs.dealUpdates ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    prefs.dealUpdates ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">In-App Audio Chimes</div>
                  <div className="text-[11px] text-slate-500">Audible notification on real-time messages</div>
                </div>
              </div>
              <button
                onClick={() => handleToggle('soundAlerts')}
                className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  prefs.soundAlerts ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    prefs.soundAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 4: PRIVACY & DATA */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Shield className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Privacy & Visibility</h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Eye className="w-4 h-4 text-slate-500" />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Public Directory Listing</div>
                  <div className="text-[11px] text-slate-500">Show company overview in verified exchange directory</div>
                </div>
              </div>
              <button
                onClick={() => handleToggle('privacyPublicDirectory')}
                className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                  prefs.privacyPublicDirectory ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    prefs.privacyPublicDirectory ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed pt-2">
              EcoExchange strictly respects enterprise confidentiality. Financial amounts, tax identifiers, and internal negotiations are only accessible to verified transaction counterparties.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreferencesPage;
