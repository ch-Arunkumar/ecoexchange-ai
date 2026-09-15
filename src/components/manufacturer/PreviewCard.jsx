import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MapPin, Building2, Tag, Calendar, Leaf } from 'lucide-react';

export const PreviewCard = ({ formData, imagesCount }) => {
  const estCarbon = (parseFloat(formData.quantity) || 0) * 1.8;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="sticky top-24 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Live Preview Card
          </span>
        </div>
        <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          AI Category Ready
        </span>
      </div>

      {/* Main Title & Quantity */}
      <div>
        <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          {formData.materialType || 'Material Name'}
        </h3>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {formData.quantity ? `${formData.quantity} ${formData.unit}` : '0 Tons'}
          </span>
          {formData.quality && (
            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-xs font-bold">
              {formData.quality} Quality
            </span>
          )}
        </div>
      </div>

      {/* Carbon Offset Estimate Card */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/60 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
          <Leaf className="w-4 h-4 text-emerald-500" />
          <span>Est. Carbon Reduction</span>
        </div>
        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{estCarbon.toFixed(1)} Tons CO₂</span>
      </div>

      {/* Details List */}
      <div className="space-y-3 bg-slate-50/80 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span>Industry</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">
            {formData.industryName || 'ABC Industries'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>Location</span>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">
            {formData.location || 'Not Specified'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-slate-400" />
            <span>Expected Price</span>
          </div>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {formData.expectedPrice ? `₹${formData.expectedPrice}` : 'Negotiable'}
          </span>
        </div>

        {formData.availableUntil && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Available Until</span>
            </div>
            <span className="font-bold text-slate-900 dark:text-white">
              {formData.availableUntil}
            </span>
          </div>
        )}
      </div>

      {/* Description Snippet */}
      {formData.description && (
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Description
          </span>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
            {formData.description}
          </p>
        </div>
      )}

      {/* Attachments counter */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">
        <span>Attached Images</span>
        <span className="font-bold text-slate-700 dark:text-slate-200">{imagesCount} file(s)</span>
      </div>
    </motion.div>
  );
};

export default PreviewCard;
