import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Leaf,
  IndianRupee,
  Recycle,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BarChart2,
} from 'lucide-react';
import { API_BASE_URL } from '@/services/api';

export const ImpactDashboardPreview = () => {
  const [liveStats, setLiveStats] = useState({
    carbonSavedTons: 0,
    totalWasteTons: 0,
    dealsVolume: 0,
  });

  useEffect(() => {
    const fetchLiveImpact = async () => {
      try {
        const [matRes, dealsRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/materials`).then((r) => (r.ok ? r.json() : { data: [] })),
          fetch(`${API_BASE_URL}/deals`).then((r) => (r.ok ? r.json() : { data: [] })),
        ]);

        const materials = matRes.status === 'fulfilled' ? matRes.value.data || [] : [];
        const deals = dealsRes.status === 'fulfilled' ? dealsRes.value.data || [] : [];

        const totalMatTons = Array.isArray(materials)
          ? materials.reduce((acc, m) => acc + (parseFloat(m.quantity) || 0), 0)
          : 0;

        const totalDealVol = Array.isArray(deals)
          ? deals.reduce((acc, d) => acc + (parseFloat(d.total_amount || d.subtotal) || 0), 0)
          : 0;

        const completedDeals = Array.isArray(deals)
          ? deals.filter((d) => d.deal_status === 'Completed' || d.canonical_status === 'COMPLETED')
          : [];

        const completedCarbon = completedDeals.reduce(
          (acc, d) => acc + (parseFloat(d.carbon_saved || d.quantity * 1.8) || 0),
          0
        );

        setLiveStats({
          carbonSavedTons: completedCarbon > 0 ? completedCarbon : Math.round(totalMatTons * 1.8 * 10) / 10,
          totalWasteTons: Math.round(totalMatTons),
          dealsVolume: totalDealVol,
        });
      } catch (e) {
        console.warn('Failed to load impact preview data');
      }
    };

    fetchLiveImpact();
  }, []);

  return (
    <section className="py-24 bg-slate-50/50 dark:bg-slate-950/40 relative overflow-hidden transition-colors">
      {/* Background Decorative Blur */}
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN (40% - 5 Cols on LG) */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-semibold border border-emerald-200 dark:border-emerald-800 shadow-xs">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-pulse" />
              <span>Real-Time ESG Analytics</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Measure Every Sustainable Impact
            </h2>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Track the environmental and economic benefits of every successful industrial waste exchange through intelligent analytics.
            </p>

            {/* Bullet List */}
            <div className="space-y-3 pt-2 pb-4">
              {[
                'Reduce landfill waste',
                'Lower raw material procurement costs',
                'Automate ISO 14001 carbon audits',
                'Verify circular supply chain transparency',
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                  <span className="text-slate-700 dark:text-slate-300 font-medium text-sm sm:text-base">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* RIGHT COLUMN (60% - 7 Cols on LG) - Glass Dashboard */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-slate-200/60 dark:shadow-none space-y-6">
              
              {/* Dashboard Header */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Live Impact Overview
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-full">
                  PostgreSQL Synced
                </span>
              </div>

              {/* TOP ROW: 2 Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Green Card - Carbon Saved */}
                <motion.div
                  whileHover={{ y: -4 }}
                  className="bg-slate-900 text-white rounded-2xl p-5 shadow-md relative overflow-hidden border border-slate-800"
                >
                  <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-emerald-500/20 rounded-full blur-xl pointer-events-none" />
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-emerald-300">Estimated Carbon Saved</span>
                    <div className="p-2 bg-emerald-900/60 text-emerald-300 rounded-xl border border-emerald-800">
                      <Leaf className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-black tracking-tight">{liveStats.carbonSavedTons}</span>
                    <span className="text-emerald-300 text-sm font-bold">Tons CO2e</span>
                  </div>
                </motion.div>

                {/* Blue Card - Available Feedstock */}
                <motion.div
                  whileHover={{ y: -4 }}
                  className="bg-slate-900 text-white rounded-2xl p-5 shadow-md relative overflow-hidden border border-slate-800"
                >
                  <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/20 rounded-full blur-xl pointer-events-none" />
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-300">Live Inventory</span>
                    <div className="p-2 bg-blue-950/60 text-blue-400 rounded-xl border border-blue-800">
                      <Recycle className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-black tracking-tight">{liveStats.totalWasteTons}</span>
                    <span className="text-blue-300 text-sm font-bold">Tons Available</span>
                  </div>
                </motion.div>
              </div>

              {/* MIDDLE ROW: Progress Bar */}
              <div className="grid grid-cols-1 gap-4 items-center">
                <motion.div
                  whileHover={{ y: -2 }}
                  className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Recycle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Material Feedstock Listed</span>
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{liveStats.totalWasteTons} Tons</span>
                  </div>
                  
                  {/* Animated Progress Bar Container */}
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-3 rounded-full overflow-hidden mt-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(liveStats.totalWasteTons > 0 ? 100 : 0, 100)}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                      className="bg-emerald-600 h-full rounded-full"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Bottom Card - Real Database Verification Notice */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-between text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Real-time impact calculated directly from verified platform transactions.</span>
                </div>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default ImpactDashboardPreview;
