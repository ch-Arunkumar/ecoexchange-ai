import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Leaf, Trees, Trash2, Zap, Droplets, Recycle, AlertCircle, RefreshCw } from 'lucide-react';
import { sustainabilityService } from '@/services/sustainabilityService';

export const EnvironmentalImpact = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await sustainabilityService.getDashboard();
      setData(res.data || null);
    } catch (err) {
      setError(typeof err === 'string' ? err : err.message || 'Unable to load sustainability data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-center gap-3 text-slate-500">
        <RefreshCw className="w-5 h-5 animate-spin text-emerald-600" />
        <span className="text-sm font-bold">Calculating sustainability impact...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-rose-900 dark:text-rose-200">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="font-bold">Unable to load sustainability data.</span>
        </div>
        <button
          onClick={fetchMetrics}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const completedCount = data?.completedExchanges || 0;
  const co2Saved = data?.totalCo2Saved || 0;
  const wasteDiverted = data?.totalWasteDiverted || 0;
  const trees = data?.treesEquivalent || 0;
  const water = data?.totalWaterSaved || 0;
  const energy = data?.totalEnergySaved || 0;

  const metrics = [
    {
      title: 'Estimated CO₂ Impact',
      value: `${co2Saved} Tons`,
      sub: 'Factor-based calculation',
      icon: Leaf,
      color: 'stroke-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      title: 'Waste Diverted',
      value: `${wasteDiverted} Tons`,
      sub: `${(wasteDiverted * 1000).toLocaleString()} kg total`,
      icon: Trash2,
      color: 'stroke-teal-500 text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60',
    },
    {
      title: 'Trees Equivalent',
      value: `${trees} Trees`,
      sub: 'Based on CO₂ offset',
      icon: Trees,
      color: 'stroke-green-500 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60',
    },
    {
      title: 'Water Conserved',
      value: `${water.toLocaleString()} L`,
      sub: 'Process water saved',
      icon: Droplets,
      color: 'stroke-cyan-500 text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60',
    },
    {
      title: 'Energy Conserved',
      value: `${energy.toLocaleString()} kWh`,
      sub: 'Grid power saved',
      icon: Zap,
      color: 'stroke-amber-500 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60',
    },
    {
      title: 'Completed Exchanges',
      value: `${completedCount}`,
      sub: 'Verified completed deals',
      icon: Recycle,
      color: 'stroke-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Sustainability & Environmental Impact</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Estimated environmental impact based on project-defined factors from completed material exchanges.
          </p>
        </div>
        <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold self-start sm:self-auto">
          Completed Deals Only
        </span>
      </div>

      {completedCount === 0 ? (
        <div className="py-12 text-center text-slate-500 dark:text-slate-400 space-y-2">
          <Recycle className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No completed exchanges yet.</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your sustainability impact will appear here after a material exchange is completed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {metrics.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 transition-all flex items-center justify-between shadow-2xs"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    {item.title}
                  </span>
                  <p className="text-xl font-black text-slate-900 dark:text-white">{item.value}</p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{item.sub}</p>
                </div>
                <div className={`p-3 rounded-2xl ${item.color} flex items-center justify-center shrink-0`}>
                  <IconComp className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default EnvironmentalImpact;
