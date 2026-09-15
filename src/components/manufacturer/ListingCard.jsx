import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Edit3, Trash2, Copy, Sparkles, MapPin, Calendar, Building2, Leaf } from 'lucide-react';

const statusStyles = {
  Matched: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Analyzing: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  Pending: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  Paused: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  Expired: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
};

export const ListingCard = ({ listing, onAction }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col justify-between space-y-4"
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {listing.category}
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">{listing.material}</h3>
        </div>
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyles[listing.status]}`}>
          {listing.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 bg-slate-50/80 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">Quantity</span>
          <span className="font-bold text-slate-900 dark:text-white">{listing.quantity}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">AI Score</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            {listing.aiScore}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">Location</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">{listing.location}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">Created Date</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block">{listing.createdDate}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => onAction('View', listing)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-colors"
          title="View"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => onAction('Edit', listing)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition-colors"
          title="Edit"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onAction('Duplicate', listing)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl transition-colors"
          title="Duplicate"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={() => onAction('Delete', listing)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

export default ListingCard;
