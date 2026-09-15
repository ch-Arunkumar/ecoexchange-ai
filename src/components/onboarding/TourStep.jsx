import React from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const TourStep = ({ step, stepIndex, totalSteps, onNext, onPrev, onSkip, onFinish }) => {
  const Icon = step.icon;
  const isLast = stepIndex === totalSteps - 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 15, scale: 0.95 }}
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-w-lg w-full relative z-50"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              Step {stepIndex + 1} of {totalSteps}
            </span>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {step.title}
            </h3>
          </div>
        </div>

        <button
          onClick={onSkip}
          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          title="Skip Tour"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Description Content */}
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
        {step.description}
      </p>

      {/* Progress Bar Indicator */}
      <div className="space-y-1">
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.3 }}
            className="h-full bg-emerald-500 rounded-full"
          />
        </div>
        <div className="flex justify-between text-[10px] font-bold text-slate-400">
          <span>Progress</span>
          <span>{Math.round(((stepIndex + 1) / totalSteps) * 100)}%</span>
        </div>
      </div>

      {/* Controls Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={onPrev}
          disabled={stepIndex === 0}
          className={`flex items-center gap-1 text-xs font-bold px-3.5 py-2 rounded-xl transition-all ${
            stepIndex === 0
              ? 'opacity-40 cursor-not-allowed text-slate-400'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {isLast ? (
          <button
            onClick={onFinish}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all"
          >
            <span>Finish Tour</span>
            <CheckCircle2 className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-extrabold text-xs shadow-md transition-all"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default TourStep;
