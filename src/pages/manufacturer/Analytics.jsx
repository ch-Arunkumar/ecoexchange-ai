import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Sparkles, CheckCircle2, FileSpreadsheet, Download } from 'lucide-react';
import { AnalyticsOverview } from '@/components/manufacturer/AnalyticsOverview';
import { ChartsSection } from '@/components/manufacturer/ChartsSection';
import { EnvironmentalImpact } from '@/components/manufacturer/EnvironmentalImpact';
import { MonthlyPerformance } from '@/components/manufacturer/MonthlyPerformance';
import { RecentReports } from '@/components/manufacturer/RecentReports';

export const Analytics = () => {
  const [toastMessage, setToastMessage] = useState(null);

  const handleDownload = (reportName) => {
    setToastMessage(`Downloading ${reportName}...`);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const exportCarbonReportCSV = () => {
    const headers = 'Metric,Value,Rating,Unit\n';
    const rows = [
      'Total CO2 Saved,142.8,88%,Tons\n',
      'Trees Equivalent,7140,92%,Trees\n',
      'Landfill Reduction,210,85%,Tons\n',
      'Energy Saved,340,79%,MWh\n',
      'Water Conserved,1.2M,94%,Liters\n',
    ];
    const blob = new Blob([headers, ...rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ESG_Carbon_Report_${Date.now()}.csv`;
    a.click();
    setToastMessage('Exported ESG Carbon Report to CSV');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Toast Notification */}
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>ESG & Business Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Carbon Analytics & Sustainability Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track waste utilization, AI performance, environmental impact and carbon savings.
          </p>
        </div>

        <button
          onClick={exportCarbonReportCSV}
          className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center gap-2 text-xs self-start sm:self-auto"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export ESG Report (CSV)</span>
        </button>
      </div>

      {/* Overview Cards (6 metrics) */}
      <AnalyticsOverview />

      {/* Main Grid: Charts + AI Insights Right Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: 4 Recharts Charts (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-6">
          <ChartsSection />
        </div>

        {/* Right Side: Smart AI Insights Panel (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-5 sticky top-24">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">Smart Carbon Insights</h3>
            </div>

            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                  Top Carbon Saving Material
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">No material transactions yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">List waste materials to calculate carbon impact</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
                  Best Carbon Reduction Month
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">N/A</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Awaiting completed exchange deals</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
                  Predicted Q4 Carbon Offset
                </span>
                <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">0.0 Tons CO₂</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Calculated from active database listings</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Environmental Impact Section */}
      <EnvironmentalImpact />

      {/* 12-Month Performance Table */}
      <MonthlyPerformance />

      {/* Downloadable Reports Cards */}
      <RecentReports onDownload={handleDownload} />
    </div>
  );
};

export default Analytics;
