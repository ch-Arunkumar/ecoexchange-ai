import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, Lock, ArrowRight, DollarSign } from 'lucide-react';

const STAGES = [
  { id: 1, label: 'Offer Accepted', desc: 'Deal terms & price agreed' },
  { id: 2, label: 'Escrow Created', desc: 'Vault account initialized' },
  { id: 3, label: 'Payment Received', desc: 'Funds locked securely' },
  { id: 4, label: 'Shipment Started', desc: 'Logistics in progress' },
  { id: 5, label: 'Delivered', desc: 'Quality & weight verified' },
  { id: 6, label: 'Completed', desc: 'Escrow released to seller' },
];

export const EscrowStatus = ({ currentStage = 4, amount = '$84,500' }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-200 dark:border-purple-800">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              EcoExchange Escrow Vault
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Neutral third-party fund protection with milestone release logic.
            </p>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 px-4 py-2 rounded-2xl flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <div className="text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
              Protected Amount
            </span>
            <span className="text-sm font-extrabold text-purple-950 dark:text-purple-200">
              {amount}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar Track */}
      <div className="relative pt-2 pb-6">
        <div className="absolute top-6 left-6 right-6 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full" />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${((currentStage - 1) / (STAGES.length - 1)) * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute top-6 left-6 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-purple-600 rounded-full"
        />

        <div className="relative grid grid-cols-6 gap-2 text-center">
          {STAGES.map((stage) => {
            const isDone = stage.id < currentStage;
            const isCurrent = stage.id === currentStage;

            return (
              <div key={stage.id} className="flex flex-col items-center group">
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: isCurrent ? 1.15 : 1 }}
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-black transition-all z-10 ${
                    isDone
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                      : isCurrent
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30 ring-4 ring-purple-100 dark:ring-purple-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-5 h-5" /> : stage.id}
                </motion.div>

                <span
                  className={`text-xs font-bold mt-3 leading-tight ${
                    isCurrent
                      ? 'text-purple-600 dark:text-purple-400 font-extrabold'
                      : isDone
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {stage.label}
                </span>

                <span className="text-[10px] text-slate-400 dark:text-slate-500 hidden sm:block mt-1">
                  {stage.desc}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EscrowStatus;
