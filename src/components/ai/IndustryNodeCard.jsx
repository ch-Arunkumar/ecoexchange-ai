import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Navigation, DollarSign, Leaf, Zap, ArrowRight, Award } from 'lucide-react';

export const IndustryNodeCard = ({ industry, isSelected, onClick }) => {
  if (!industry) return null;

  const matchScore = industry.matchScore || 90;

  const getBadgeColor = (score) => {
    if (score >= 92) return 'bg-emerald-600 text-white shadow-emerald-500/20';
    if (score >= 88) return 'bg-blue-600 text-white shadow-blue-500/20';
    return 'bg-teal-600 text-white shadow-teal-500/20';
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`cursor-pointer rounded-3xl p-6 transition-all duration-300 relative overflow-hidden backdrop-blur-xl ${
        isSelected
          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-emerald-500 shadow-xl ring-4 ring-emerald-500/10'
          : 'bg-white dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-sm ${
              isSelected
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/40'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              {industry.sector || 'Downstream Industry'}
            </span>
            <h4 className="text-lg font-bold leading-snug">{industry.name}</h4>
          </div>
        </div>

        <div className={`px-3 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1 shadow-sm ${getBadgeColor(matchScore)}`}>
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{matchScore}% MATCH</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 py-3 px-3 rounded-2xl mb-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[11px] mb-0.5">
            <Navigation className="w-3 h-3 text-blue-500" />
            <span>Distance</span>
          </div>
          <span className="text-xs font-black text-slate-900 dark:text-white">{industry.distance || '42 km'}</span>
        </div>

        <div className="text-center border-x border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[11px] mb-0.5">
            <DollarSign className="w-3 h-3 text-emerald-500" />
            <span>Est. Value</span>
          </div>
          <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">{industry.revenue || '$84,500'}</span>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-[11px] mb-0.5">
            <Leaf className="w-3 h-3 text-teal-500" />
            <span>CO2 Saved</span>
          </div>
          <span className="text-xs font-black text-teal-700 dark:text-teal-400">{industry.carbonReduction || '140 Tons'}</span>
        </div>
      </div>

      {industry.applications && (
        <div className="mb-4">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">Intended Application</span>
          <div className="flex flex-wrap gap-1.5">
            {industry.applications.map((app, idx) => (
              <span
                key={idx}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60"
              >
                {app}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
          <Award className="w-3.5 h-3.5 text-amber-500" />
          <span>Confidence: <strong className="text-slate-900 dark:text-white">{industry.confidence || '94%'}</strong></span>
        </div>

        <button
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
            isSelected
              ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 hover:bg-emerald-700'
              : 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-emerald-600'
          }`}
        >
          <span>Select Node</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
};

export default IndustryNodeCard;
