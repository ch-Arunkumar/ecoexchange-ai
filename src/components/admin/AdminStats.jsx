import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Factory, Users, Package, RefreshCw, FileText, Handshake, Recycle, Leaf, Loader2 } from 'lucide-react';
import { adminService } from '@/services/adminService';

export const AdminStats = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    manufacturers: 0,
    buyers: 0,
    activeMaterials: 0,
    activeRequests: 0,
    activeDeals: 0,
    completedDeals: 0,
    materialReusedTons: 0,
    estimatedCarbonSavedTons: 0,
  });

  useEffect(() => {
    let isMounted = true;
    const loadStats = async () => {
      setLoading(true);
      try {
        const res = await adminService.getStats();
        if (isMounted && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.warn('Failed to load admin stats:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadStats();
    return () => { isMounted = false; };
  }, []);

  const cards = [
    { title: 'Total Users', value: loading ? '...' : `${stats.totalUsers}`, change: 'Registered platform users', icon: Users, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800/80' },
    { title: 'Manufacturers', value: loading ? '...' : `${stats.manufacturers}`, change: 'Material sellers', icon: Factory, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/80' },
    { title: 'Buyers', value: loading ? '...' : `${stats.buyers}`, change: 'Material buyers', icon: Users, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80' },
    { title: 'Active Materials', value: loading ? '...' : `${stats.activeMaterials}`, change: 'Available catalog items', icon: Package, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/80' },
    { title: 'Active Requests', value: loading ? '...' : `${stats.activeRequests}`, change: 'Pending buyer requests', icon: FileText, color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200 dark:border-cyan-800/80' },
    { title: 'Active Deals', value: loading ? '...' : `${stats.activeDeals}`, change: 'In-progress deals', icon: Handshake, color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800/80' },
    { title: 'Completed Deals', value: loading ? '...' : `${stats.completedDeals}`, change: 'Successful exchanges', icon: RefreshCw, color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800/80' },
    { title: 'Material Reused', value: loading ? '...' : `${stats.materialReusedTons} Tons`, change: 'Waste diverted from landfill', icon: Recycle, color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 border-green-200 dark:border-green-800/80' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card, idx) => {
        const IconComp = card.icon;
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.04 }}
            className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between transition-colors min-h-[120px]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {card.title}
              </span>
              <div className={`p-2.5 rounded-2xl border ${card.color}`}>
                <IconComp className="w-4 h-4" />
              </div>
            </div>

            <div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{card.value}</div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">{card.change}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default AdminStats;
