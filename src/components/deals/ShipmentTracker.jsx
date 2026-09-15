import React from 'react';
import { motion } from 'framer-motion';
import { Truck, MapPin, Calendar, CheckCircle, Package, AlertCircle } from 'lucide-react';

const SHIPMENT_STEPS = [
  { id: 1, title: 'Request Accepted', desc: 'Deal created in database' },
  { id: 2, title: 'Ready for Pickup', desc: 'Manufacturer confirmed material is ready' },
  { id: 3, title: 'Buyer Self-Pickup', desc: 'Buyer arranges vehicle & collects material' },
  { id: 4, title: 'Material Received', desc: 'Receipt confirmed & deal completed' },
];

export const ShipmentTracker = ({ currentStep = 2, pickupLocation = 'Hyderabad, Telangana' }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Self-Pickup & Handover Tracker
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Pickup Location: <strong className="text-slate-900 dark:text-white">{pickupLocation}</strong></span>
            </p>
          </div>
        </div>

        <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
          Buyer Self-Pickup
        </span>
      </div>

      {/* Informational Message */}
      <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="block font-bold">Transportation Notice:</strong>
          <span>Pickup is arranged by the buyer. Please arrange your own transportation and collect the material from the manufacturer's pickup location.</span>
        </div>
      </div>

      <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
        {SHIPMENT_STEPS.map((step) => {
          const isPassed = step.id < currentStep;
          const isCurrent = step.id === currentStep;

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: step.id * 0.05 }}
              className="relative group"
            >
              <div
                className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold z-10 transition-all ${
                  isPassed
                    ? 'bg-emerald-500 text-white ring-4 ring-white dark:ring-slate-900'
                    : isCurrent
                    ? 'bg-emerald-600 text-white ring-4 ring-emerald-100 dark:ring-emerald-950 animate-pulse'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500 ring-4 ring-white dark:ring-slate-900'
                }`}
              >
                {isPassed ? <CheckCircle className="w-3 h-3" /> : step.id}
              </div>

              <div
                className={`p-3.5 rounded-2xl border transition-all ${
                  isCurrent
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className={`text-xs font-bold ${
                      isCurrent
                        ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {step.title}
                  </h4>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default ShipmentTracker;
