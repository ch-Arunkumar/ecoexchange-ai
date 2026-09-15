import React from 'react';
import { Eye, Check, X, MessageSquare, Sparkles, Truck, CheckCircle2, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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

export const RequestTable = ({ requests, onViewDetails, onAccept, onReject, onStatusChange, onMessage }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
      <div className="overflow-x-auto max-h-[600px]">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10">
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/90 backdrop-blur-md text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4">Buyer</th>
              <th className="py-3.5 px-4">Company</th>
              <th className="py-3.5 px-4">Requested Material</th>
              <th className="py-3.5 px-4">Quantity</th>
              <th className="py-3.5 px-4">Offer Price</th>
              <th className="py-3.5 px-4">AI Match</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Date</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200">
            {requests.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                <td className="py-4 px-4 font-semibold text-slate-900 dark:text-white">{row.buyerName}</td>
                <td className="py-4 px-4 font-bold text-slate-800 dark:text-slate-200">
                  <span className="text-slate-900 dark:text-white font-bold">{row.company}</span>
                </td>
                <td className="py-4 px-4 text-slate-700 dark:text-slate-300">{row.requestedMaterial}</td>
                <td className="py-4 px-4 font-medium text-slate-600 dark:text-slate-300">{row.quantity}</td>
                <td className="py-4 px-4 font-bold text-emerald-600 dark:text-emerald-400">{row.offerPrice}</td>
                <td className="py-4 px-4">
                  {row.aiMatchScore ? (
                    <span className="inline-flex items-center gap-1 font-bold text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-900">
                      <Sparkles className="w-3 h-3" />
                      {row.aiMatchScore}
                    </span>
                  ) : (
                    <span className="text-slate-400 font-semibold text-xs">Matching Pending</span>
                  )}
                  {row.consistencyWarning && (
                    <span className="block text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5" title={row.consistencyWarning}>
                      Review Required
                    </span>
                  )}
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyles[row.status] || 'bg-slate-50 text-slate-600'}`}>
                    {row.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-xs">{row.date}</td>
                <td className="py-4 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      onClick={() => onViewDetails(row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onMessage(row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                      title="Message"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>

                    {/* Step 1: Pending -> Accept / Reject */}
                    {row.status === 'Pending' && (
                      <>
                        <button
                          onClick={() => onAccept(row)}
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors font-bold text-xs"
                          title="Accept Request"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onReject(row)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors font-bold text-xs"
                          title="Reject Request"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}

                    {['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(row.status) && (
                      <a
                        href={row.deal_id ? `/orders?orderId=${row.deal_id}` : '/orders'}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1 shadow-xs"
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>View Order</span>
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RequestTable;
