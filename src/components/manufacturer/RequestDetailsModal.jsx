import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Building2, User, Sparkles, Calendar, Truck, Tag, Check, MessageSquare, CheckCircle2, ShieldCheck, Leaf } from 'lucide-react';

export const RequestDetailsModal = ({ item, onClose, onAccept, onReject, onStatusChange, onMessage }) => {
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

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full p-6 sm:p-8 z-10 space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{item.aiMatchScore ? `${item.aiMatchScore} Match` : 'Matching Pending'}</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Request #{item.id} Details
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Consistency Warning Alert */}
          {item.consistencyWarning && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs font-bold text-amber-700 dark:text-amber-300">
              ⚠️ {item.consistencyWarning}
            </div>
          )}

          {/* Buyer & Company Info */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                <span className="font-bold text-slate-900 dark:text-white">{item.buyerName}</span>
              </div>
              <span className="text-slate-500 dark:text-slate-400 font-semibold">{item.location}</span>
            </div>

            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-bold text-slate-900 dark:text-white">{item.company}</span>
            </div>
          </div>

          {/* Request Offer Details */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Material</span>
              <span className="font-bold text-slate-900 dark:text-white text-sm mt-0.5 block">{item.requestedMaterial}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Quantity</span>
              <span className="font-bold text-slate-900 dark:text-white text-sm mt-0.5 block">{item.quantity}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800">
              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase block">Offered Price</span>
              <span className="font-black text-emerald-800 dark:text-emerald-200 text-base mt-0.5 block">{item.offerPrice}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Status</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm mt-0.5 block">{item.status}</span>
            </div>
          </div>

          {/* 6-Step Workflow Milestone Progress Bar */}
          {item.status !== 'Rejected' && item.status !== 'Cancelled' && (
            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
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

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 text-center text-[10px] font-bold">
                <div className={`p-1.5 rounded-lg border ${
                  ['Pending', 'Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
                }`}>
                  1. Request Received
                </div>
                <div className={`p-1.5 rounded-lg border ${
                  ['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
                }`}>
                  2. Accepted
                </div>
                <div className={`p-1.5 rounded-lg border ${
                  ['Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
                }`}>
                  3. Deal Confirmed
                </div>
                <div className={`p-1.5 rounded-lg border ${
                  ['Pickup Scheduled', 'Picked Up', 'Completed'].includes(item.status)
                    ? 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
                }`}>
                  4. Pickup Scheduled
                </div>
                <div className={`p-1.5 rounded-lg border ${
                  ['Picked Up', 'Completed'].includes(item.status)
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
                }`}>
                  5. Picked Up
                </div>
                <div className={`p-1.5 rounded-lg border ${
                  item.status === 'Completed'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-100 dark:border-slate-800'
                }`}>
                  6. Completed
                </div>
              </div>
            </div>
          )}

          {/* Transport & Details */}
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
              <Truck className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              <span><strong className="text-slate-900 dark:text-white">Transport:</strong> Buyer Arranged</span>
            </div>

            {item.reason && (
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block">Notes & Fulfillment Details</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{item.reason}</p>
              </div>
            )}
          </div>

          {/* Completed Sustainability Impact */}
          {item.status === 'Completed' && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
              <Leaf className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <strong className="text-emerald-900 dark:text-emerald-200 block">Sustainability Result Recorded</strong>
                <span>100% circular diversion from landfill verified in repository.</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => {
                onClose();
                onMessage(item);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Message</span>
            </button>

            {item.status === 'Pending' && (
              <>
                <button
                  onClick={() => {
                    onClose();
                    onReject(item);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold text-xs hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-all"
                >
                  Reject
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onAccept(item);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  <span>Accept</span>
                </button>
              </>
            )}

            {item.status === 'Accepted' && onStatusChange && (
              <button
                onClick={() => {
                  onClose();
                  onStatusChange(item.id, 'Deal Confirmed');
                }}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/20 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Deal</span>
              </button>
            )}

            {item.status === 'Pickup Scheduled' && onStatusChange && (
              <button
                onClick={() => {
                  onClose();
                  onStatusChange(item.id, 'Picked Up');
                }}
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 flex items-center gap-1.5"
              >
                <Truck className="w-4 h-4" />
                <span>Mark Material Picked Up</span>
              </button>
            )}

            {item.status === 'Picked Up' && onStatusChange && (
              <button
                onClick={() => {
                  onClose();
                  onStatusChange(item.id, 'Completed');
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Complete Deal</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default RequestDetailsModal;
