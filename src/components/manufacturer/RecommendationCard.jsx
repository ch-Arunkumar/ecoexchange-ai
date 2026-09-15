import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MapPin, Building2, TrendingUp, Leaf, Eye, MessageSquare, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const RecommendationCard = ({ item, onViewDetails, onContactBuyer }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between space-y-5 h-full"
    >
      {/* Header Info */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {item.quantity} • {item.quality} Quality
          </span>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
            {item.material}
          </h3>
        </div>

        {/* AI Score Badge */}
        <div className="flex flex-col items-end">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-black shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            {item.score}% Match
          </span>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1 uppercase">
            {item.status}
          </span>
        </div>
      </div>

      {/* Target Buyer Info */}
      <div className="bg-slate-50/80 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <span className="truncate">{item.recommendedIndustry}</span>
          </div>
          <span className="text-amber-500 font-extrabold flex items-center gap-0.5">
            <Star className="w-3 h-3 fill-current" /> 4.9
          </span>
        </div>

        <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>{item.location}</span>
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-300">{item.distance}</span>
        </div>
      </div>

      {/* Compatibility Level & Reasons List */}
      <div className="space-y-2 text-[11px] font-semibold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="flex justify-between items-center pb-1.5 border-b border-slate-200/40 dark:border-slate-700/40">
          <span className="font-extrabold text-slate-800 dark:text-slate-200">Match Compatibility</span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400 uppercase text-[10px] bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            {item.matchLevel || (item.score >= 80 ? 'Excellent Match' : 'Good Match')}
          </span>
        </div>

        {Array.isArray(item.reasons) && item.reasons.length > 0 ? (
          <div className="space-y-1 pt-1 text-[10px] text-slate-700 dark:text-slate-300 font-medium">
            {item.reasons.slice(0, 4).map((reason, rIdx) => (
              <div key={rIdx} className="flex items-start gap-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">{reason.startsWith('✗') ? '✗' : '✓'}</span>
                <span className="truncate">{reason.replace(/^[✓✗]\s*/, '')}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1 pt-1">
            <div className="flex justify-between items-center text-[10px]">
              <span>Material Compatibility</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.breakdown?.materialScore ?? 95}%</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <span>Quantity & Proximity</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.breakdown?.quantityScore ?? 90}%</span>
            </div>
          </div>
        )}
      </div>

      {/* Financial & Environmental Metrics */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-emerald-50/60 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-100/80 dark:border-emerald-900/60">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
            <TrendingUp className="w-3 h-3" />
            <span>Cost Savings</span>
          </div>
          <span className="text-sm font-black text-emerald-800 dark:text-emerald-300 mt-0.5 block">
            {item.costSavings}
          </span>
        </div>

        <div className="bg-teal-50/60 dark:bg-teal-950/40 p-2.5 rounded-xl border border-teal-100/80 dark:border-teal-900/60">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-teal-700 dark:text-teal-400">
            <Leaf className="w-3 h-3" />
            <span>CO₂ Reduction</span>
          </div>
          <span className="text-sm font-black text-teal-800 dark:text-teal-300 mt-0.5 block">
            {item.co2Reduction}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => onViewDetails(item)}
          className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5 focus:outline-none"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Details</span>
        </button>

        <button
          onClick={() => navigate('/chat')}
          className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 focus:outline-none"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Contact Buyer</span>
        </button>
      </div>
    </motion.div>
  );
};

export default RecommendationCard;
