import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, MapPin, Tag, ShieldCheck, DollarSign, Calendar, Sparkles, Building2 } from 'lucide-react';

export const MaterialDetailsModal = ({ isOpen, onClose, material }) => {
  if (!isOpen || !material) return null;

  const item = material.original || material;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 max-w-xl w-full border border-slate-200/80 dark:border-slate-800 shadow-2xl space-y-6 my-8"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
                <Package className="w-3.5 h-3.5" />
                {item.category || 'Industrial Material'}
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {item.title || material.material || 'Material Listing'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">QUANTITY</span>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                {item.quantity ? `${item.quantity} ${item.unit || 'Tons'}` : material.quantity || 'N/A'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">QUALITY GRADE</span>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                {item.quality_grade || item.qualityGrade || 'Grade A'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">ESTIMATED VALUE</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                {item.price ? `₹${item.price.toLocaleString()}` : 'Market Negotiable'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">LOCATION</span>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                {item.city || material.location || 'Hyderabad Zone'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">AVAILABILITY</span>
              <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                {item.availability || 'Available'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 font-bold block mb-1">CO2 OFFSET</span>
              <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                {item.carbon_saving ? `${item.carbon_saving} CO2e` : '1.8 Tons CO2e'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description & Purity Details</h4>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 leading-relaxed">
              {item.description || 'No detailed description specified.'}
            </p>
          </div>

          {/* Footer */}
          <div className="pt-2 flex items-center justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-colors"
            >
              Close Details
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MaterialDetailsModal;
