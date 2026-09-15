import React from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Package,
  Handshake,
  Recycle,
  Leaf,
  Users,
  Sparkles,
} from 'lucide-react';

export const CompanyStatistics = ({ stats = {} }) => {
  const statItems = [
    { label: 'Years in Business', value: stats.yearsInBusiness || 'Verified', icon: Calendar, color: 'text-blue-500' },
    { label: 'Total Listings', value: stats.totalListings !== undefined ? `${stats.totalListings}` : '0', icon: Package, color: 'text-emerald-500' },
    { label: 'Successful Deals', value: stats.successfulDeals !== undefined ? `${stats.successfulDeals}` : '0', icon: Handshake, color: 'text-purple-500' },
    { label: 'Waste Reused', value: stats.wasteReused || '0 Tons', icon: Recycle, color: 'text-teal-500' },
    { label: 'CO₂ Saved', value: stats.co2Saved || '0.0 CO2e', icon: Leaf, color: 'text-green-500' },
    { label: 'Repeat Buyers', value: stats.repeatBuyers || 'N/A', icon: Users, color: 'text-sky-500' },
    { label: 'AI Match Accuracy', value: stats.aiAccuracy || 'Active', icon: Sparkles, color: 'text-indigo-500' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Business Statistics & Performance Metrics
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Audited Platform Metrics
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {statItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="bg-slate-50/80 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-center space-y-2"
            >
              <div className="flex justify-center">
                <Icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {item.value}
              </div>
              <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 leading-tight">
                {item.label}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default CompanyStatistics;
