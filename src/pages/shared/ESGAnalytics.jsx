import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  ShieldCheck,
  Leaf,
  Users,
  Building2,
  TrendingUp,
  Download,
  CheckCircle2,
  FileSpreadsheet,
  AlertTriangle,
  Sparkles,
  Loader2,
  Recycle,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { EnvironmentalImpact } from '@/components/manufacturer/EnvironmentalImpact';
import { sustainabilityService } from '@/services/sustainabilityService';

export const ESGAnalytics = () => {
  const [toastMessage, setToastMessage] = useState(null);
  const [esgData, setEsgData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEsgData();
  }, []);

  const fetchEsgData = async () => {
    setLoading(true);
    try {
      const res = await sustainabilityService.getDashboard();
      setEsgData(res.data || null);
    } catch (err) {
      console.warn('Failed to load ESG Dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const completedCount = esgData?.completedExchanges || 0;
  const co2Saved = esgData?.totalCo2Saved || 0;
  const wasteDiverted = esgData?.totalWasteDiverted || 0;
  const rating = esgData?.esgRating || 'N/A';
  const circularity = esgData?.circularIndex || '0%';

  const handleDownload = (reportType) => {
    const headers = 'Metric,Value,Status\n';
    const rows = [
      `CO2 Offset,${co2Saved} Tons,Calculated\n`,
      `Waste Diverted,${wasteDiverted} Tons,Calculated\n`,
      `Completed Circular Trades,${completedCount},Verified\n`,
      `ESG Rating,${rating},Verified\n`,
    ];
    const blob = new Blob([headers, ...rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ESG_${reportType}_Audit_${Date.now()}.csv`;
    a.click();
    showToast(`Exported ${reportType} ESG Report to CSV`);
  };

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>ESG Audit & Governance Dashboard | EcoExchange AI</title>
        <meta
          name="description"
          content="Track Environmental, Social, and Governance scores, regulatory compliance, and verified carbon ratings."
        />
      </Helmet>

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

      {/* PAGE HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-black px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/80 flex items-center gap-1.5 uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              ESG Framework Compliance
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Sustainability & ESG Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Quantify environmental impact and waste diversion calculated from real completed material exchanges.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleDownload('Annual')}
            className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center gap-2 text-xs cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export ESG Report (CSV)</span>
          </button>
        </div>
      </div>

      {/* REAL ENVIRONMENTAL IMPACT SECTION */}
      <EnvironmentalImpact />

      {/* CORE ESG PILLAR SCORES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: 'Verified ESG Rating',
            value: rating,
            status: completedCount > 0 ? `${completedCount} Completed Trades` : 'Awaiting Completed Deals',
            color: 'border-emerald-500 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50',
            icon: Award,
          },
          {
            title: 'Carbon Saved',
            value: `${co2Saved} Tons`,
            status: 'Lifecycle Calculated',
            color: 'border-green-500 text-green-600 bg-green-50 dark:bg-green-950/50',
            icon: Leaf,
          },
          {
            title: 'Waste Diverted',
            value: `${wasteDiverted} Tons`,
            status: 'Secondary Resource Loop',
            color: 'border-blue-500 text-blue-600 bg-blue-50 dark:bg-blue-950/50',
            icon: Users,
          },
          {
            title: 'Circularity Index',
            value: circularity,
            status: completedCount > 0 ? 'Verified Feedstock' : 'No Completed Trades',
            color: 'border-purple-500 text-purple-600 bg-purple-50 dark:bg-purple-950/50',
            icon: ShieldCheck,
          },
        ].map((kpi, idx) => {
          const IconComp = kpi.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-400 dark:text-slate-500">{kpi.title}</span>
                <div className={`p-2 rounded-xl ${kpi.color}`}>
                  <IconComp className="w-5 h-5" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{kpi.value}</h3>
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 block">
                  {kpi.status}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ESG TRANSACTION VALIDATION */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">ESG Impact Verification Status</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">All environmental metrics are mathematically computed from valid completed deal logs in the database.</p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
            Audit Ready
          </span>
        </div>

        {completedCount === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Recycle className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No completed transactions to audit yet.</p>
            <p className="text-xs text-slate-500">
              When a material transaction reaches the "Completed" state, its verified weight and category emissions factor will automatically populate your formal ESG scorecard.
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              <strong>Verified Enterprise Record:</strong> Successfully audited <strong>{completedCount}</strong> completed circular economy material transfer(s) yielding <strong>{co2Saved} Tons</strong> of avoided CO₂ equivalent.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ESGAnalytics;
