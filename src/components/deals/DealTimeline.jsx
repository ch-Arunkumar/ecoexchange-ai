import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  Check,
  Truck,
  Building2,
  FileCheck,
  ShieldCheck,
  Sparkles,
  ArrowDown,
} from 'lucide-react';

const STAGES = [
  {
    key: 'ACCEPTED',
    name: 'Accepted',
    desc: 'Manufacturer accepted the buyer feedstock request.',
  },
  {
    key: 'DEAL_CONFIRMED',
    name: 'Deal Confirmed',
    desc: 'Both parties agreed on terms, quantity and pricing.',
  },
  {
    key: 'LOGISTICS_PENDING',
    name: 'Logistics Pending',
    desc: 'Awaiting buyer vehicle transport details (Sprint 5).',
  },
  {
    key: 'PICKUP_SCHEDULED',
    name: 'Pickup Scheduled',
    desc: 'Pickup date and warehouse collection slot assigned.',
  },
  {
    key: 'MATERIAL_COLLECTED',
    name: 'Material Collected',
    desc: 'Material verified and picked up from facility.',
  },
  {
    key: 'COMPLETED',
    name: 'Completed',
    desc: 'Material delivered, escrow fulfilled, and circular CO2 saved.',
  },
];

export const DealTimeline = ({ currentStatus = 'ACCEPTED', createdDate = 'Recent' }) => {
  const norm = String(currentStatus).toUpperCase().replace(/\s+/g, '_');

  const getStageIndex = (st) => {
    if (st === 'ACCEPTED' || st === 'ACTIVE') return 0;
    if (st === 'DEAL_CONFIRMED' || st === 'CONFIRMED') return 1;
    if (st === 'LOGISTICS_PENDING') return 2;
    if (st === 'PICKUP_SCHEDULED' || st === 'READY_FOR_PICKUP') return 3;
    if (st === 'MATERIAL_COLLECTED' || st === 'PICKED_UP' || st === 'IN_TRANSIT') return 4;
    if (st === 'COMPLETED' || st === 'DELIVERED') return 5;
    return 0;
  };

  const activeIdx = getStageIndex(norm);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-500" />
          Deal Status Lifecycle Timeline
        </h3>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
          Step {activeIdx + 1} of 6
        </span>
      </div>

      <div className="space-y-4">
        {STAGES.map((stage, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          const isPending = idx > activeIdx;

          return (
            <motion.div
              key={stage.key}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                isCurrent
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 shadow-sm ring-1 ring-emerald-500/20'
                  : isDone
                  ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800'
                  : 'bg-slate-50/30 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/50 opacity-60'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 font-black text-xs ${
                  isDone
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-emerald-500 text-slate-950 animate-pulse'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : idx + 1}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`text-xs font-black ${
                      isCurrent
                        ? 'text-emerald-900 dark:text-emerald-200'
                        : isDone
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {stage.name}
                  </h4>
                  {isCurrent && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white">
                      Current State
                    </span>
                  )}
                  {isDone && (
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      Completed
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {stage.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default DealTimeline;
