import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Leaf, ShieldCheck, Zap } from 'lucide-react';

export const QuickTips = () => {
  const tips = [
    {
      title: 'Daily Purity Optimization',
      icon: Lightbulb,
      description: 'Accurate moisture and purity testing increases AI match confidence by up to 14% and speeds up buyer deal acceptance.',
      tag: 'Best Practice',
      color: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    },
    {
      title: 'Carbon Avoidance Certification',
      icon: Leaf,
      description: 'Completing deals through EcoExchange escrow automatically generates audited ISO 14064 GHG reduction certificates.',
      tag: 'ESG Impact',
      color: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
    },
    {
      title: 'Escrow Dispute Protection',
      icon: ShieldCheck,
      description: 'Always attach weighing bridge slips during pickup to ensure automatic escrow clearance within 24 hours of delivery.',
      tag: 'Escrow Vault',
      color: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800',
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-500" />
          Pro-Tips & Circular Economy Best Practices
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Daily Recommendation
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {tips.map((tip, idx) => {
          const Icon = tip.icon;
          return (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-xl border ${tip.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                  {tip.tag}
                </span>
              </div>

              <h4 className="text-xs font-extrabold text-slate-900 dark:text-white">
                {tip.title}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {tip.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default QuickTips;
