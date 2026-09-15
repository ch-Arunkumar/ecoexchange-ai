import React from 'react';
import { motion } from 'framer-motion';
import { Layers, CheckCircle, Percent, Leaf } from 'lucide-react';

export const AISummaryCards = ({ recommendations = [] }) => {
  const totalAnalyzed = recommendations.length;
  const successfulMatches = recommendations.filter((r) => (r.score || 0) >= 75).length;
  const avgScore = totalAnalyzed > 0
    ? (recommendations.reduce((acc, r) => acc + (r.score || 0), 0) / totalAnalyzed).toFixed(1)
    : '0';

  // Calculate real total carbon offset from actual listings
  const totalCarbon = recommendations.reduce((acc, r) => {
    const rawCarbon = parseFloat(r.co2Reduction) || 0;
    return acc + rawCarbon;
  }, 0).toFixed(1);

  const stats = [
    {
      title: 'Total Listings Analyzed',
      value: totalAnalyzed.toString(),
      change: totalAnalyzed > 0 ? '100% evaluated by AI' : 'No listings to analyze',
      icon: Layers,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 border-blue-100 dark:border-blue-900',
    },
    {
      title: 'Successful Matches',
      value: successfulMatches.toString(),
      change: totalAnalyzed > 0 ? `${Math.round((successfulMatches / totalAnalyzed) * 100)}% Match rate` : '0% Match rate',
      icon: CheckCircle,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-100 dark:border-emerald-900',
    },
    {
      title: 'Average Match Score',
      value: `${avgScore}%`,
      change: totalAnalyzed > 0 ? 'Multi-factor weighted average' : 'Awaiting listings',
      icon: Percent,
      color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 border-teal-100 dark:border-teal-900',
    },
    {
      title: 'Estimated Carbon Savings',
      value: `${totalCarbon} Tons`,
      change: totalAnalyzed > 0 ? `CO₂ diversion impact` : 'Zero carbon diverted',
      icon: Leaf,
      color: 'text-green-600 bg-green-50 dark:bg-green-950/60 border-green-100 dark:border-green-900',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {stats.map((stat, idx) => {
        const IconComp = stat.icon;
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.08 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {stat.title}
              </span>
              <div className={`p-3 rounded-2xl border ${stat.color}`}>
                <IconComp className="w-5 h-5" />
              </div>
            </div>

            <div>
              <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">
                {stat.value}
              </div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{stat.change}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default AISummaryCards;
