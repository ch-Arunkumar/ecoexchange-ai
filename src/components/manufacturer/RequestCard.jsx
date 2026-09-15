import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Check, X, MessageSquare, Sparkles, Building2, CheckCircle2, Truck, Package } from 'lucide-react';

const statusStyles = {
  Pending: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  Accepted: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  'Deal Confirmed': 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  'Pickup Scheduled': 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800',
  'Picked Up': 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  Completed: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Rejected: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  Cancelled: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700',
};

export const RequestCard = ({ item, onViewDetails, onAccept, onReject, onStatusChange, onMessage }) => {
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
            {item.buyerName}
          </span>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {item.company}
          </h3>
        </div>
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyles[item.status] || 'bg-slate-50 text-slate-600'}`}>
          {item.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">Requested Waste</span>
          <span className="font-bold text-slate-900 dark:text-white">{item.requestedMaterial}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">Quantity</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{item.quantity}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">Offer Price</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.offerPrice}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase">AI Match</span>
          {item.aiMatchScore ? (
            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              {item.aiMatchScore}
            </span>
          ) : (
            <span className="text-slate-400 font-semibold text-[11px]">Matching Pending</span>
          )}
        </div>
      </div>

      {item.consistencyWarning && (
        <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-[11px] font-bold text-amber-700 dark:text-amber-400">
          ⚠️ {item.consistencyWarning}
        </div>
      )}

      {/* 6-Step Workflow Progress Tracker */}
      {item.status !== 'Rejected' && item.status !== 'Cancelled' && (
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            <span>Workflow Progress</span>
            <span>
              Step {
                item.status === 'Pending' ? 1 :
                item.status === 'Accepted' ? 2 :
                item.status === 'Deal Confirmed' ? 3 :
                item.status === 'Pickup Scheduled' ? 4 :
                item.status === 'Picked Up' ? 5 :
                item.status === 'Completed' ? 6 : 1
              } of 6
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-1 text-center text-[9px] font-bold">
            <div className={`p-1 rounded-md border ${
              ['Pending', 'Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
            }`}>
              1. Received
            </div>
            <div className={`p-1 rounded-md border ${
              ['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
            }`}>
              2. Accepted
            </div>
            <div className={`p-1 rounded-md border ${
              ['Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
            }`}>
              3. Confirmed
            </div>
            <div className={`p-1 rounded-md border ${
              ['Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                ? 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
            }`}>
              4. Scheduled
            </div>
            <div className={`p-1 rounded-md border ${
              ['Picked Up', 'Completed'].includes(item.status)
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
            }`}>
              5. Picked Up
            </div>
            <div className={`p-1 rounded-md border ${
              item.status === 'Completed'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
            }`}>
              6. Completed
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={() => onViewDetails(item)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-colors"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
        <button
          onClick={() => onMessage(item)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl transition-colors"
          title="Message"
        >
          <MessageSquare className="w-4 h-4" />
        </button>

        {item.status === 'Pending' && (
          <>
            <button
              onClick={() => onAccept(item)}
              className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl transition-colors"
              title="Accept"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => onReject(item)}
              className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
              title="Reject"
            >
              <X className="w-4 h-4" />
            </button>
          </>
        )}

        {['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status) && (
          <a
            href={item.deal_id ? `/orders?orderId=${item.deal_id}` : '/orders'}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Package className="w-3.5 h-3.5" />
            <span>View Order #{item.deal_number ? String(item.deal_number).replace(/^DEAL-/, 'ECO-') : (item.deal_id ? `ECO-2026-${String(item.deal_id).padStart(4, '0')}` : '')}</span>
          </a>
        )}
      </div>
    </motion.div>
  );
};

export default RequestCard;
