import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Package, MessageSquare, MapPin, CheckCircle, Truck, Check, CheckCircle2, Sparkles, Clock, AlertCircle, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const statusBadgeMap = {
  ACCEPTED: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  Accepted: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  DEAL_CONFIRMED: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  'Deal Confirmed': 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  LOGISTICS_PENDING: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  'Logistics Pending': 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  PICKUP_SCHEDULED: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800',
  'Pickup Scheduled': 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800',
  MATERIAL_COLLECTED: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  'Material Collected': 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  'Picked Up': 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  COMPLETED: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Completed: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  CANCELLED: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  Cancelled: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  Active: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  Confirmed: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
};

export const DealCard = ({ deal, onViewDetails, userRole, onUpdateStatus, onArrangePickup, onConfirmPickup, onCompleteDeal }) => {
  const navigate = useNavigate();
  const canonical = (deal.canonical_status || deal.status || 'ACCEPTED').toUpperCase().replace(/\s+/g, '_');
  const badgeStyle = statusBadgeMap[deal.deal_status] || statusBadgeMap[canonical] || statusBadgeMap.ACCEPTED;
  const isMfg = userRole === 'manufacturer';
  const isBuyer = userRole === 'buyer';

  return (
    <motion.tr
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -15 }}
      onClick={() => onViewDetails(deal)}
      className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer border-b border-slate-100 dark:border-slate-800/80 text-xs"
    >
      <td className="py-4 px-4 font-black text-slate-900 dark:text-white">
        <div className="space-y-1">
          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md font-mono text-[11px] block w-fit">
            {deal.id || deal.deal_id}
          </span>
          {deal.invoiceNumber && (
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold block">
              {deal.invoiceNumber}
            </span>
          )}
        </div>
      </td>


      <td className="py-4 px-4 font-bold text-slate-900 dark:text-white max-w-[180px] truncate">
        <div className="flex items-center gap-2">
          <Package className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span className="truncate">{deal.material || deal.material_name}</span>
        </div>
      </td>

      {/* Buyer */}
      <td className="py-4 px-4 text-slate-700 dark:text-slate-300 max-w-[160px] truncate font-medium">
        <span className="font-extrabold text-slate-900 dark:text-white">
          {deal.buyer || deal.buyer_company}
        </span>
      </td>

      {/* Manufacturer */}
      <td className="py-4 px-4 text-slate-700 dark:text-slate-300 max-w-[160px] truncate font-medium">
        <span className="font-extrabold text-slate-900 dark:text-white">
          {deal.manufacturer || deal.manufacturer_company}
        </span>
      </td>

      <td className="py-4 px-4 font-extrabold text-slate-900 dark:text-white">
        {deal.quantity}
      </td>

      <td className="py-4 px-4 font-black text-emerald-600 dark:text-emerald-400">
        <div className="flex flex-col">
          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
            ₹{parseFloat(deal.price || 0).toLocaleString('en-IN')} / {deal.unit || 'Ton'}
          </span>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
            Subtotal: ₹{parseFloat(deal.subtotal || (deal.rawQuantity * (deal.price || 0))).toLocaleString('en-IN')}
          </span>
        </div>
      </td>

      <td className="py-4 px-4">
        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${badgeStyle}`}>
          {deal.deal_status || deal.status}
        </span>
      </td>

      <td className="py-4 px-4 text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1 text-[11px]">
          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
          <span className="truncate">{deal.pickupAddress || deal.location || 'Hyderabad'}</span>
        </div>
      </td>

      <td className="py-4 px-4 text-slate-400 dark:text-slate-500 whitespace-nowrap">
        {deal.createdDate || new Date(deal.created_at || Date.now()).toLocaleDateString()}
      </td>

      <td className="py-4 px-4 text-right">
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          {/* Manufacturer Actions */}
          {isMfg && canonical === 'ACCEPTED' && (
            <button
              onClick={() => onUpdateStatus && onUpdateStatus(deal.dbId || deal.id, 'DEAL_CONFIRMED')}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirm Deal</span>
            </button>
          )}

          {isMfg && (canonical === 'DEAL_CONFIRMED' || canonical === 'LOGISTICS_PENDING') && (
            <span className="px-2.5 py-1 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-full text-[10px] font-bold">
              Awaiting Buyer Vehicle
            </span>
          )}

          {isMfg && canonical === 'PICKUP_SCHEDULED' && (
            <button
              onClick={() => onConfirmPickup ? onConfirmPickup(deal.dbId || deal.id) : (onUpdateStatus && onUpdateStatus(deal.dbId || deal.id, 'MATERIAL_COLLECTED'))}
              className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Confirm Pickup</span>
            </button>
          )}

          {isMfg && canonical === 'MATERIAL_COLLECTED' && (
            <button
              onClick={() => onCompleteDeal ? onCompleteDeal(deal.dbId || deal.id) : (onUpdateStatus && onUpdateStatus(deal.dbId || deal.id, 'COMPLETED'))}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Complete Deal</span>
            </button>
          )}

          {/* Buyer Actions */}
          {isBuyer && canonical === 'ACCEPTED' && (
            <button
              onClick={() => onUpdateStatus && onUpdateStatus(deal.dbId || deal.id, 'DEAL_CONFIRMED')}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirm Deal</span>
            </button>
          )}

          {isBuyer && (canonical === 'DEAL_CONFIRMED' || canonical === 'LOGISTICS_PENDING') && (
            <button
              onClick={() => onArrangePickup ? onArrangePickup(deal) : onViewDetails(deal)}
              className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Arrange Pickup</span>
            </button>
          )}

          {isBuyer && canonical === 'PICKUP_SCHEDULED' && (
            <span className="px-2.5 py-1 bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 rounded-full text-[10px] font-bold">
              Pickup Scheduled
            </span>
          )}

          {isBuyer && canonical === 'MATERIAL_COLLECTED' && (
            <button
              onClick={() => onCompleteDeal ? onCompleteDeal(deal.dbId || deal.id) : (onUpdateStatus && onUpdateStatus(deal.dbId || deal.id, 'COMPLETED'))}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Confirm Receipt</span>
            </button>
          )}

          {canonical === 'COMPLETED' && (
            <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Completed
            </span>
          )}

          <button
            onClick={() => onViewDetails(deal)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </td>
    </motion.tr>
  );
};

export default DealCard;
