import React from 'react';
import { motion } from 'framer-motion';
import { Package, Sparkles, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MaterialPortfolio = ({ materials = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Package className="w-4 h-4 text-emerald-500" />
          Active Material Portfolio ({materials.length})
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          Live Inventory
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {materials.map((mat, idx) => (
          <motion.div
            key={mat.id || mat.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group bg-slate-50/80 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  {mat.category || 'Raw Scrap'}
                </span>
                {mat.purity && (
                  <span className="text-[10px] font-extrabold text-purple-600 dark:text-purple-400">
                    {mat.purity} Purity
                  </span>
                )}
              </div>

              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                {mat.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {mat.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
              <div className="text-xs font-black text-slate-900 dark:text-white">
                {mat.quantity}
              </div>

              <button
                onClick={() => navigate('/deals')}
                className="flex items-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform"
              >
                <span>Request Deal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default MaterialPortfolio;
