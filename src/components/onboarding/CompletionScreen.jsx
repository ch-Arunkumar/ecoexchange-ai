import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, LayoutDashboard, ShoppingBag, ArrowRight } from 'lucide-react';

export const CompletionScreen = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl text-center space-y-8 max-w-2xl mx-auto my-auto relative overflow-hidden">
      {/* Background Graphic Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Celebration Icon */}
      <div className="w-20 h-20 rounded-3xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xl ring-8 ring-emerald-50 dark:ring-emerald-950/40">
        <Sparkles className="w-10 h-10 animate-bounce" />
      </div>

      <div className="space-y-3 max-w-lg mx-auto">
        <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Tour Completed
        </span>
        <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          You're Ready To Start Building A Circular Economy
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          Congratulations! You now have a complete understanding of EcoExchange AI platform capabilities, AI vector matching, and escrow security.
        </p>
      </div>

      {/* Action CTA Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => navigate('/manufacturer/dashboard')}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 transition-all"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Go To Dashboard</span>
        </button>

        <button
          onClick={() => navigate('/buyer/marketplace')}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-extrabold text-xs shadow-xs transition-all"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Explore Marketplace</span>
        </button>

        <button
          onClick={() => navigate('/ai-graph')}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold text-xs transition-all"
        >
          <Sparkles className="w-4 h-4 text-emerald-500" />
          <span>View AI Graph</span>
        </button>
      </div>
    </div>
  );
};

export default CompletionScreen;
