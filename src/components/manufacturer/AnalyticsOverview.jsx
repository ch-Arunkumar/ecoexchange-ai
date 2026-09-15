import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, Sparkles, RefreshCw, IndianRupee, Leaf, Droplets } from 'lucide-react';
import { analyticsService } from '@/services/analyticsService';
import { useAuth } from '@/context/AuthContext';

export const AnalyticsOverview = () => {
  const { user } = useAuth();
  const [data, setData] = useState({
    wasteUploaded: '0 Tons',
    successfulMatches: '0 Deals',
    reuseRate: 'N/A',
    revenueGenerated: '₹0',
    carbonSaved: '0 Tons',
    waterSaved: 'N/A',
  });

  useEffect(() => {
    let isMounted = true;
    const fetchAnalytics = async () => {
      try {
        const companyId = user?.company_id || user?.companyId || 1;
        const res = await analyticsService.getCompanyAnalytics(companyId);
        if (isMounted && res?.data) {
          const carbonStr = typeof res.data.carbonSaved === 'string' ? res.data.carbonSaved : `${res.data.carbonSaved || 0} Tons`;
          setData({
            wasteUploaded: `${res.data.wasteUploaded || res.data.monthlyListings || 0} Tons`,
            successfulMatches: `${res.data.completedDeals || 0} Deals`,
            reuseRate: res.data.reuseRate ? `${res.data.reuseRate}%` : 'N/A',
            revenueGenerated: res.data.totalRevenue || '₹0',
            carbonSaved: carbonStr.includes('Tons') ? carbonStr : `${carbonStr} Tons`,
            waterSaved: res.data.waterSaved ? `${res.data.waterSaved} Liters` : 'N/A',
          });
        }
      } catch (err) {
        // Retain empty state
      }
    };
    fetchAnalytics();
    return () => { isMounted = false; };
  }, [user]);

  const cards = [
    {
      title: 'Total Waste Uploaded',
      value: data.wasteUploaded,
      change: 'Catalog listings',
      icon: Package,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      title: 'Successful Matches',
      value: data.successfulMatches,
      change: 'Active match conversion',
      icon: Sparkles,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      title: 'Reuse Rate',
      value: data.reuseRate,
      change: 'Circular reuse metric',
      icon: RefreshCw,
      color: 'text-teal-600 bg-teal-50 border-teal-100',
    },
    {
      title: 'Revenue Generated',
      value: data.revenueGenerated,
      change: 'Completed trade revenue',
      icon: IndianRupee,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      title: 'Carbon Saved',
      value: data.carbonSaved,
      change: 'CO₂ diverted from landfill',
      icon: Leaf,
      color: 'text-green-600 bg-green-50 border-green-100',
    },
    {
      title: 'Water Saved',
      value: data.waterSaved,
      change: 'Industrial conservation',
      icon: Droplets,
      color: 'text-cyan-600 bg-cyan-50 border-cyan-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {cards.map((stat, idx) => {
        const IconComp = stat.icon;
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.06 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between"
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

export default AnalyticsOverview;
