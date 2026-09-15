import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Recycle, Droplets, Globe, TrendingUp } from 'lucide-react';

export const SustainabilityMetrics = ({ metrics }) => {
  const defaultMetrics = [
    { title: 'Carbon Saved', value: '0.0 CO2e', target: 'Verified Deals', percent: 0, icon: Leaf, color: 'emerald' },
    { title: 'Landfill Reduction', value: '0 Tons', target: 'Verified Deals', percent: 0, icon: Recycle, color: 'blue' },
    { title: 'Water Conserved', value: '0 Gallons', target: 'Verified Deals', percent: 0, icon: Droplets, color: 'sky' },
    { title: 'Circular Economy Score', value: '0 / 100', target: 'Audit Basis', percent: 0, icon: Globe, color: 'purple' },
  ];

  const list = metrics || defaultMetrics;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Leaf className="w-4 h-4 text-emerald-500" />
          Sustainability & Circular Impact Metrics
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Validated Impact
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {list.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-slate-50/80 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {m.title}
                </span>
                <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <div className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  {m.value}
                </div>
                <span className="text-[10px] text-slate-400">Target: {m.target}</span>
              </div>

              {/* Animated Progress Bar */}
              <div className="space-y-1">
                <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${m.percent}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  <span>Progress</span>
                  <span>{m.percent}%</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SustainabilityMetrics;
