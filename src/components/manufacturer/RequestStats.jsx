import React from 'react';
import { motion } from 'framer-motion';
import { Users, Clock, CheckCircle2, Award, Truck, ShieldCheck } from 'lucide-react';

export const RequestStats = ({ requests }) => {
  const total = requests.length;
  const pending = requests.filter((r) => r.status === 'Pending').length;
  const inProgress = requests.filter((r) => ['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up'].includes(r.status)).length;
  const completed = requests.filter((r) => r.status === 'Completed').length;

  const stats = [
    {
      title: 'Total Requests',
      value: total,
      icon: Users,
      color: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700',
    },
    {
      title: 'Pending Review',
      value: pending,
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800',
    },
    {
      title: 'Active Deals & Fulfillment',
      value: inProgress,
      icon: Truck,
      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800',
    },
    {
      title: 'Completed Deals',
      value: completed,
      icon: ShieldCheck,
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800',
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

export default RequestStats;
