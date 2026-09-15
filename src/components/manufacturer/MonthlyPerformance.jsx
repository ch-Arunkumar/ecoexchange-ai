import React from 'react';
import { motion } from 'framer-motion';

const monthlyData = [];

export const MonthlyPerformance = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">12-Month Performance History</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Historical breakdown of material exchanges and revenue</p>
        </div>
        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-800">
          Last 12 Months
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-wider">
              <th className="pb-3.5 px-3">Month</th>
              <th className="pb-3.5 px-3">Waste Uploaded</th>
              <th className="pb-3.5 px-3">Matches</th>
              <th className="pb-3.5 px-3">Revenue</th>
              <th className="pb-3.5 px-3">Carbon Saved</th>
              <th className="pb-3.5 px-3 text-right">Success Rate</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm font-medium text-slate-700 dark:text-slate-300">
            {monthlyData.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-xs text-slate-400 font-semibold">
                  No monthly performance history recorded yet.
                </td>
              </tr>
            ) : (
              monthlyData.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                <td className="py-3.5 px-3 font-bold text-slate-900 dark:text-white">{row.month}</td>
                <td className="py-3.5 px-3 text-slate-600 dark:text-slate-400">{row.waste}</td>
                <td className="py-3.5 px-3 font-semibold text-slate-800 dark:text-slate-200">{row.matches}</td>
                <td className="py-3.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">{row.revenue}</td>
                <td className="py-3.5 px-3 text-teal-600 dark:text-teal-400 font-semibold">{row.carbon}</td>
                <td className="py-3.5 px-3 text-right font-extrabold text-slate-900 dark:text-white">{row.rate}</td>
              </tr>
            )))
            }
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default MonthlyPerformance;
