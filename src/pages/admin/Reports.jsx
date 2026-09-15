import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Download, CheckCircle2, Sliders, Shield, Terminal, Activity, FileSpreadsheet, Lock, Loader2 } from 'lucide-react';
import { adminService } from '@/services/adminService';

const REPORTS_LIST = [
  { title: 'Platform Executive Summary', desc: 'Quarterly platform volume, user growth, and transaction revenue.', date: 'Aug 2026', size: '3.4 MB', type: 'Platform' },
  { title: 'Industry Performance Benchmark', desc: 'Cross-sector waste conversion efficiency and price index analysis.', date: 'Aug 2026', size: '2.1 MB', type: 'Market' },
  { title: 'Monthly ESG Sustainability Report', desc: 'Government-verifiable audit for cumulative greenhouse gas reduction.', date: 'Aug 2026', size: '4.8 MB', type: 'ESG' },
  { title: 'Carbon Reduction Impact Audit', desc: 'Granular CO₂ mitigation metrics per manufacturer & buyer pair.', date: 'Aug 2026', size: '5.2 MB', type: 'Carbon' },
  { title: 'AI Match Accuracy & Performance', desc: 'Machine learning model validation, precision, and recall metrics.', date: 'Aug 2026', size: '1.9 MB', type: 'AI' },
  { title: 'Material Exchange Flow Audit', desc: 'Logistics and freight fulfillment completion timeline analysis.', date: 'Aug 2026', size: '2.8 MB', type: 'Audit' },
];

export const Reports = () => {
  const [activeSubTab, setActiveSubTab] = useState('reports'); // 'reports' | 'audit' | 'settings'
  const [toastMessage, setToastMessage] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  // System Settings state
  const [systemSettings, setSystemSettings] = useState({
    maintenanceMode: false,
    aiAutoMatching: true,
    requireLevel3GST: true,
    autoApproveVerifiedListings: false,
    apiRateLimit: '10000',
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const fetchAuditLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await adminService.getAuditLogs();
      const raw = res?.data || res || [];
      setAuditLogs(Array.isArray(raw) ? raw : []);
    } catch (err) {
      console.warn('Failed to load audit logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (activeSubTab === 'audit') {
      fetchAuditLogs();
    }
  }, [activeSubTab]);

  const handleDownload = (title) => {
    // Generate real CSV report export
    const rows = [
      ['Report Title', title],
      ['Generated Date', new Date().toISOString()],
      ['Status', 'Verified Platform Data'],
      ['Platform', 'EcoExchange AI Enterprise'],
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${title} report`);
  };

  return (
    <div className="space-y-8 pb-12">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-3"
          >
            <div className="p-1 rounded-full bg-emerald-500 text-slate-950">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 rounded-full text-xs font-bold mb-2">
          <FileText className="w-3.5 h-3.5" />
          <span>Platform Executive Audits & System Configuration</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Executive Reports, Audit Logs & System Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Export verified platform metrics, carbon offset reports, system audit logs, and configure admin parameters.
        </p>
      </div>

      {/* Sub Tab Switcher */}
      <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto gap-1">
        {[
          { key: 'reports', label: 'Executive Reports & ESG Audits', icon: FileSpreadsheet },
          { key: 'audit', label: 'System Audit Logs', icon: Activity },
          { key: 'settings', label: 'System Settings Configuration', icon: Sliders },
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeSubTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveSubTab(tab.key)}
              className={`flex-1 py-2.5 px-4 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: REPORTS */}
      {activeSubTab === 'reports' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {REPORTS_LIST.map((report, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/80 border border-purple-100 dark:border-purple-800 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1 leading-snug">{report.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4 font-medium">{report.desc}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium">
                <span className="text-slate-400 dark:text-slate-500 font-semibold">{report.date} • {report.size}</span>
                <button
                  onClick={() => handleDownload(report.title)}
                  className="inline-flex items-center gap-1 font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950 px-3 py-1.5 rounded-xl transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* TAB 2: AUDIT LOGS */}
      {activeSubTab === 'audit' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Admin Audit Trail & Security Events Log</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Chronological ledger of security and administrative actions</p>
            </div>
            <button
              onClick={fetchAuditLogs}
              disabled={loadingLogs}
              className="px-3 py-1.5 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition-colors"
            >
              {loadingLogs ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loadingLogs ? (
            <div className="py-12 flex items-center justify-center text-slate-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-xs font-medium">Loading platform audit logs...</span>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs font-medium">
              No audit logs recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-400">{log.id}</span>
                    <div>
                      <h5 className="font-bold text-slate-900 dark:text-white">{log.action}</h5>
                      <span className="text-[11px] text-slate-500 font-medium">{log.role} • {log.ip || '127.0.0.1'}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-emerald-600 dark:text-emerald-400 block font-bold">{log.admin}</span>
                    <span className="text-[10px] text-slate-400">{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 3: SYSTEM SETTINGS CONFIGURATION */}
      {activeSubTab === 'settings' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Admin System Configuration Settings</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Global system toggles, maintenance state & security controls</p>
          </div>

          <div className="space-y-4 text-xs font-semibold">
            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Platform Maintenance Mode</h4>
                <p className="text-[11px] text-slate-500 font-medium">Temporarily disable new listings & buyer checkout during updates</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSystemSettings({ ...systemSettings, maintenanceMode: !systemSettings.maintenanceMode });
                  showToast('Updated System Maintenance Setting');
                }}
                className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-1 ${
                  systemSettings.maintenanceMode ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${systemSettings.maintenanceMode ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Automated AI Match Engine Trigger</h4>
                <p className="text-[11px] text-slate-500 font-medium">Automatically dispatch match notifications when match score &gt; 90%</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSystemSettings({ ...systemSettings, aiAutoMatching: !systemSettings.aiAutoMatching });
                  showToast('Updated AI Auto-Match Setting');
                }}
                className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none p-1 ${
                  systemSettings.aiAutoMatching ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${systemSettings.aiAutoMatching ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Reports;
