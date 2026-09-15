import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { wasteService } from '@/services/wasteService';
import { sustainabilityService } from '@/services/sustainabilityService';
import { Loader2 } from 'lucide-react';

const COLORS = ['#10B981', '#0D9488', '#0284C7', '#6366F1', '#8B5CF6', '#EC4899'];

export const ChartsSection = () => {
  const [loading, setLoading] = useState(true);
  const [monthlyWasteData, setMonthlyWasteData] = useState([]);
  const [monthlyMatchesData, setMonthlyMatchesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [carbonData, setCarbonData] = useState([]);

  useEffect(() => {
    fetchRealChartData();
  }, []);

  const fetchRealChartData = async () => {
    setLoading(true);
    try {
      const [materialsRes, sustainabilityRes] = await Promise.allSettled([
        wasteService.getMyListings(),
        sustainabilityService.getDashboard(),
      ]);

      const materials = materialsRes.status === 'fulfilled' ? (materialsRes.value.data || materialsRes.value || []) : [];
      const sustainability = sustainabilityRes.status === 'fulfilled' ? (sustainabilityRes.value.data || {}) : {};

      // 1. Process category distribution from real materials
      if (Array.isArray(materials) && materials.length > 0) {
        const catMap = {};
        materials.forEach((m) => {
          const cat = m.category || 'Other';
          catMap[cat] = (catMap[cat] || 0) + 1;
        });

        const total = materials.length;
        const processedCategories = Object.keys(catMap).map((catName, idx) => ({
          name: catName,
          value: Math.round((catMap[catName] / total) * 100),
          color: COLORS[idx % COLORS.length],
        }));
        setCategoryData(processedCategories);

        // 2. Process monthly waste uploaded from created_at
        const monthMap = {};
        materials.forEach((m) => {
          if (m.created_at) {
            const monthName = new Date(m.created_at).toLocaleDateString('en-US', { month: 'short' });
            monthMap[monthName] = (monthMap[monthName] || 0) + (parseFloat(m.quantity) || 0);
          }
        });
        const processedMonthlyWaste = Object.keys(monthMap).map((month) => ({
          month,
          waste: monthMap[month],
        }));
        setMonthlyWasteData(processedMonthlyWaste);
      } else {
        setCategoryData([]);
        setMonthlyWasteData([]);
      }

      // 3. Process monthly trend from sustainability dashboard if available
      if (sustainability.monthlyTrend && Array.isArray(sustainability.monthlyTrend)) {
        setCarbonData(sustainability.monthlyTrend.map((t) => ({ month: t.month, carbon: t.co2 || 0 })));
        setMonthlyMatchesData(sustainability.monthlyTrend.map((t) => ({ month: t.month, matches: t.matches || 0 })));
      } else {
        setCarbonData([]);
        setMonthlyMatchesData([]);
      }
    } catch (err) {
      console.warn('Failed to load chart analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center justify-center text-slate-400 gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
        <span className="text-xs font-semibold">Loading real-time analytics charts...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Monthly Waste Uploaded (Bar Chart) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
      >
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Waste Uploaded (Tons)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Total volume of industrial waste posted per month</p>
        </div>
        <div className="h-64 w-full flex items-center justify-center">
          {monthlyWasteData.length === 0 ? (
            <p className="text-xs text-slate-400 font-medium">No monthly waste data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyWasteData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="waste" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Chart 2: Monthly AI Matches (Line Chart) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
      >
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly AI Matches Trend</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Successful match conversions generated by AI engine</p>
        </div>
        <div className="h-64 w-full flex items-center justify-center">
          {monthlyMatchesData.length === 0 ? (
            <p className="text-xs text-slate-400 font-medium">No match conversion trend data available yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyMatchesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="matches" stroke="#0D9488" strokeWidth={3} dot={{ r: 4, fill: '#0D9488' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Chart 3: Material Categories Distribution (Pie Chart) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
      >
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Material Categories Share (%)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Distribution of waste materials in inventory</p>
        </div>
        <div className="h-64 w-full flex items-center justify-center">
          {categoryData.length === 0 ? (
            <p className="text-xs text-slate-400 font-medium">No material categories found in database.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        {categoryData.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
            {categoryData.map((cat, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                <span>{cat.name} ({cat.value}%)</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Chart 4: Carbon Reduction Impact (Area Chart) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
      >
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Cumulative CO₂ Reduction (Tons)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Environmental footprint mitigation over time</p>
        </div>
        <div className="h-64 w-full flex items-center justify-center">
          {carbonData.length === 0 ? (
            <p className="text-xs text-slate-400 font-medium">No CO₂ reduction trend data logged yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={carbonData}>
                <defs>
                  <linearGradient id="colorCarbon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="carbon" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorCarbon)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ChartsSection;
