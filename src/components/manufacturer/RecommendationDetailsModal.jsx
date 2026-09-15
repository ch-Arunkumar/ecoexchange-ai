import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Building2, MapPin, TrendingUp, Leaf, CheckCircle2, ArrowRight } from 'lucide-react';
import { GoogleMapPreview } from '@/components/common/GoogleMapPreview';

export const RecommendationDetailsModal = ({ item, onClose, onContact }) => {
  if (!item) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full p-6 sm:p-8 z-10 space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{item.score}% AI Match Confidence</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {item.material} Breakdown
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Grid Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Material Information */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <span className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px] block">
                Material Information
              </span>
              <div className="space-y-1 text-slate-700 dark:text-slate-300">
                <p><span className="font-bold text-slate-900 dark:text-white">Quantity:</span> {item.quantity}</p>
                <p><span className="font-bold text-slate-900 dark:text-white">Quality:</span> {item.quality}</p>
                <p><span className="font-bold text-slate-900 dark:text-white">Availability:</span> {item.availability}</p>
                <p><span className="font-bold text-slate-900 dark:text-white">Uploaded By:</span> {item.uploadedBy}</p>
              </div>
            </div>

            {/* Recommended Industry */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
              <span className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px] block">
                Buyer & Location
              </span>
              <div className="space-y-1 text-slate-700 dark:text-slate-300">
                <p className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {item.recommendedIndustry}
                </p>
                <p className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                  {item.location} ({item.distance})
                </p>
                <p><span className="font-bold text-slate-900 dark:text-white">Logistics:</span> Direct Freight Route Available</p>
              </div>
            </div>
          </div>

          {/* Reason for Match */}
          <div className="bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/60 p-4 rounded-2xl space-y-2">
            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
              AI Match Rationale
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {item.reasonForMatch}
            </p>
          </div>

          {/* Spatial Logistics Route Map */}
          <GoogleMapPreview
            origin={item.location && item.location !== 'Location unassigned' ? item.location : null}
            destination={item.matchedCompanyLocation || null}
            buyerFacilityName={item.matchedCompanyName || item.matchedCompany || null}
            distanceText={item.distance}
            durationText={item.breakdown?.durationText || null}
          />

          {/* Financial & Environmental Breakdown */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase">
                <TrendingUp className="w-4 h-4" />
                <span>Est. Cost Savings</span>
              </div>
              <span className="text-xl sm:text-2xl font-black text-emerald-900 dark:text-emerald-300 mt-1 block">
                {item.costSavings}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400 uppercase">
                <Leaf className="w-4 h-4" />
                <span>Carbon Impact</span>
              </div>
              <span className="text-xl sm:text-2xl font-black text-teal-900 dark:text-teal-300 mt-1 block">
                {item.co2Reduction}
              </span>
            </div>
          </div>

          {/* Suggested Next Steps */}
          <div className="space-y-2 text-xs">
            <span className="font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px] block">
              Suggested Next Steps
            </span>
            <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Verify chemical composition document specs.</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Initiate direct negotiation channel with buyer team.</span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onContact(item);
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
            >
              <span>Contact Buyer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default RecommendationDetailsModal;
