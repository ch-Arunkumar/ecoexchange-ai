import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Clock, ShoppingBag, Leaf, ArrowRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { analyticsService } from '@/services/analyticsService';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export const SummaryCards = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({
    availableFeedstock: 0,
    activeRequests: 0,
    activeDeals: 0,
    carbonContribution: '0 Tons CO2e',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await analyticsService.getDashboardSummary();
      if (res && res.data) {
        setSummary(res.data);
      }
    } catch (err) {
      console.warn('⚠️ Summary cards fetch exception:', err);
      setError('Unable to load live dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: 'Available Feedstock',
      value: `${summary.availableFeedstock} Listings`,
      change: 'View & manage your inventory',
      icon: Package,
      path: '/manufacturer/listings',
      color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/80',
    },
    {
      title: 'Active Requests',
      value: `${summary.activeRequests} Requests`,
      change: 'Incoming buyer offers',
      icon: Clock,
      path: '/manufacturer/buyer-requests',
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/80',
    },
    {
      title: 'Active Deals',
      value: `${summary.activeDeals} Deals`,
      change: 'Fulfillment & scheduling',
      icon: ShoppingBag,
      path: '/deals',
      color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 border-purple-200 dark:border-purple-800/80',
    },
    {
      title: 'Carbon Contribution',
      value: summary.carbonContribution || '0 Tons CO2e',
      change: 'Offset via circular sourcing',
      icon: Leaf,
      path: '/manufacturer/analytics',
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80',
    },
  ];

  if (error && !summary.availableFeedstock && !summary.activeRequests) {
    return (
      <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-400 flex items-center justify-between">
        <span>{error}</span>
        <button
          onClick={fetchSummary}
          className="px-3 py-1 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-all font-bold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      {cards.map((card, idx) => {
        const IconComponent = card.icon;
        return (
          <motion.div
            key={idx}
            variants={itemVariants}
            whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(card.path)}
            className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between transition-all min-h-[145px] cursor-pointer hover:border-emerald-500/50 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(card.path);
              }
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors">
                {card.title}
              </span>
              <div className={`p-3 rounded-2xl border ${card.color} group-hover:scale-110 transition-transform`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>

            <div>
              <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1 flex items-center justify-between">
                {loading ? (
                  <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg" />
                ) : (
                  <span>{card.value}</span>
                )}
                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>{card.change}</span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                  View Data →
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default SummaryCards;
