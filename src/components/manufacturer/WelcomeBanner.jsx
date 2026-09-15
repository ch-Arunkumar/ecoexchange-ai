import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const WelcomeBanner = () => {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const companyDisplayName = user?.company_name || user?.companyName || user?.full_name || user?.fullName || 'My Organization';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-emerald-500/20 flex flex-col md:flex-row items-center justify-between gap-6"
    >
      {/* Background glow effects */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

      {/* Text Content */}
      <div className="relative z-10 space-y-3 max-w-xl text-center md:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-semibold text-emerald-300">
          <Calendar className="w-3.5 h-3.5" />
          <span>{today}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          Welcome Back, <span className="bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">{companyDisplayName}</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          Manage industrial waste efficiently with AI-powered recommendations.
        </p>
      </div>

      {/* Premium Illustration Placeholder */}
      <div className="relative z-10 flex-shrink-0 w-full md:w-auto flex justify-center">
        <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 flex flex-col items-center justify-center text-center shadow-2xl group hover:scale-105 transition-transform duration-300">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-400 flex items-center justify-center shadow-lg mb-2 group-hover:rotate-12 transition-transform duration-300">
            <Sparkles className="w-8 h-8 text-slate-950" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">AI Eco Engine</span>
          <span className="text-[10px] text-slate-300 mt-0.5">Optimized Matcher v2.4</span>
        </div>
      </div>
    </motion.div>
  );
};

export default WelcomeBanner;
