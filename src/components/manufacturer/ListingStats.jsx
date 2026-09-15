import React from 'react';
import { motion } from 'framer-motion';
import { Package, CheckCircle2, Sparkles, Clock } from 'lucide-react';

export const ListingStats = ({ listings }) => {
  const total = listings.length;
  const active = listings.filter((l) => l.status === 'Matched' || l.status === 'Analyzing').length;
  const matched = listings.filter((l) => l.status === 'Matched').length;
  const pending = listings.filter((l) => l.status === 'Pending').length;

  const stats = [
    {
      title: 'Total Listings',
      value: total,
      icon: Package,
      color: 'text-slate-700 bg-slate-100 border-slate-200',
    },
    {
      title: 'Active Listings',
      value: active,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      title: 'Matched Listings',
      value: matched,
      icon: Sparkles,
      color: 'text-teal-600 bg-teal-50 border-teal-100',
    },
    {
      title: 'Pending Review',
      value: pending,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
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
            className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center justify-between"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {stat.title}
              </span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{stat.value}</div>
            </div>
            <div className={`p-3 rounded-2xl border ${stat.color}`}>
              <IconComp className="w-5 h-5" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ListingStats;
