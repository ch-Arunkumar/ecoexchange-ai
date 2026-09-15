import React from 'react';
import { motion } from 'framer-motion';
import {
  Handshake,
  Clock,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Leaf,
} from 'lucide-react';

export const DealOverview = ({ stats = {} }) => {
  const cards = [
    {
      title: 'Active Deals',
      value: stats.activeDeals || '0',
      change: 'In-progress contracts',
      isPositive: true,
      icon: Handshake,
      color: 'emerald',
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments || '₹0',
      change: 'Pending settlement',
      isPositive: true,
      icon: Clock,
      color: 'amber',
      bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      title: 'Completed Deals',
      value: stats.completedDeals || '0',
      change: 'Delivered & fulfilled',
      isPositive: true,
      icon: CheckCircle2,
      color: 'blue',
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Escrow Amount',
      value: stats.escrowAmount || '₹0',
      change: 'Escrow secured',
      isPositive: true,
      icon: ShieldCheck,
      color: 'purple',
      bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Revenue Generated',
      value: stats.revenueGenerated || '₹0',
      change: 'Total deal value',
      isPositive: true,
      icon: TrendingUp,
      color: 'teal',
      bg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    },
    {
      title: 'Carbon Saved',
      value: stats.carbonSaved || '0.0 CO2e',
      change: 'CO₂ diverted from landfill',
      isPositive: true,
      icon: Leaf,
      color: 'green',
      bg: 'bg-green-500/10 text-green-600 dark:text-green-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 rounded-3xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1.5 mb-2.5">
              <span className="text-[11px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 leading-tight">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl shrink-0 ${card.bg}`}>
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>

            <div className="space-y-1 mt-auto">
              <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight break-all">
                {card.value}
              </div>
              <div className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span>{card.change}</span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );

};

export default DealOverview;
