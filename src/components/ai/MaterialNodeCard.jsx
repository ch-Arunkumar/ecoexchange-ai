import React from 'react';
import { motion } from 'framer-motion';
import { Layers, ShieldCheck, Weight, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

export const MaterialNodeCard = ({ material, isSelected, onClick }) => {
  if (!material) return null;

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
      <div
        className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${
          isSelected
            ? 'from-emerald-400 via-teal-400 to-cyan-400'
            : 'from-blue-500 via-indigo-500 to-emerald-500'
        }`}
      />

      <div className="flex items-start justify-between mb-4 pt-1">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-sm ${
              isSelected
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/40'
                : 'bg-slate-100 text-slate-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-slate-200 dark:border-emerald-800'
            }`}
          >
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                isSelected
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {material.category || 'Industrial Waste'}
            </span>
            <h3 className="text-xl font-bold mt-1 leading-snug">{material.name}</h3>
          </div>
        </div>

        {material.purity && (
          <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/50">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{material.purity} Purity</span>
          </div>
        )}
      </div>

      <p className="text-sm mb-5 leading-relaxed text-slate-600 dark:text-slate-300">
        {material.description}
      </p>

      {material.properties && (
        <div className="flex flex-wrap gap-2 mb-5">
          {material.properties.map((prop, idx) => (
            <span
              key={idx}
              className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
            >
              {prop}
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-200/60 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs">
          <Weight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <div>
            <span className="block text-slate-500 dark:text-slate-400">Available Volume</span>
            <span className="font-bold text-slate-900 dark:text-white">{material.quantity || '450 Tons'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <div>
            <span className="block text-slate-500 dark:text-slate-400">Source Location</span>
            <span className="font-bold text-slate-900 dark:text-white">{material.origin || 'Hyderabad, TS'}</span>
          </div>
        </div>
      </div>

      {isSelected && (
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 animate-pulse text-emerald-600 dark:text-emerald-400" />
            Active Root Node in Knowledge Graph
          </span>
          <CheckCircle2 className="w-4 h-4" />
        </div>
      )}
    </motion.div>
  );
};

export default MaterialNodeCard;
