import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  ExternalLink,
  Plus,
  HelpCircle,
  FileText,
  Lock,
  Search,
  Filter,
  DollarSign,
  Banknote,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';

export const BuyerPaymentsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket() || {};

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({
    totalPaid: 0,
    paymentsPending: 0,
    payOnPickup: 0,
    protectedPending: 0,
    transactionsCount: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [selectedDealForDispute, setSelectedDealForDispute] = useState(null);
  const [disputeForm, setDisputeForm] = useState({ reason: 'Quality Discrepancy', description: '' });
  const [submittingDispute, setSubmittingDispute] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, isSuccess = true) => {
    setToast({ text: msg, isSuccess });
    setTimeout(() => setToast(null), 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [ovRes, txRes, dispRes, refRes] = await Promise.allSettled([
        paymentService.getOverview(),
        paymentService.getTransactions(),
        paymentService.getDisputes(),
        paymentService.getRefunds(),
      ]);

      if (ovRes.status === 'fulfilled' && ovRes.value?.data) {
        setOverview(ovRes.value.data);
      }
      if (txRes.status === 'fulfilled' && txRes.value?.data) {
        setTransactions(txRes.value.data);
      }
      if (dispRes.status === 'fulfilled' && dispRes.value?.data) {
        setDisputes(dispRes.value.data);
      }
      if (refRes.status === 'fulfilled' && refRes.value?.data) {
        setRefunds(refRes.value.data);
      }
    } catch (err) {
      console.warn('⚠️ Error fetching buyer payment records:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    // Listen to real-time socket events
    const handleStatusChange = () => loadData();
    if (socket) {
      socket.on('deal_status_changed', handleStatusChange);
      socket.on('payment:received', handleStatusChange);
      socket.on('payment:pending', handleStatusChange);
      socket.on('payment:disputed', handleStatusChange);
    }

    return () => {
      if (socket) {
        socket.off('deal_status_changed', handleStatusChange);
        socket.off('payment:received', handleStatusChange);
        socket.off('payment:pending', handleStatusChange);
        socket.off('payment:disputed', handleStatusChange);
      }
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const q = searchTerm.toLowerCase();
      return (
        t.dealNumber?.toLowerCase().includes(q) ||
        t.materialTitle?.toLowerCase().includes(q) ||
        t.manufacturerName?.toLowerCase().includes(q) ||
        t.paymentStatus?.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchTerm]);

  const handleCreateDispute = async (e) => {
    e.preventDefault();
    if (!selectedDealForDispute || !disputeForm.description.trim()) {
      showToast('Please select a deal and describe the issue.', false);
      return;
    }

    setSubmittingDispute(true);
    try {
      await paymentService.createDispute(selectedDealForDispute, disputeForm);
      showToast('Dispute created successfully. Payment settlement locked under review.', true);
      setDisputeModalOpen(false);
      setDisputeForm({ reason: 'Quality Discrepancy', description: '' });
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to submit dispute.', false);
    } finally {
      setSubmittingDispute(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 p-4 rounded-2xl shadow-xl flex items-center gap-3 border ${
              toast.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-800'
            }`}
          >
            {toast.isSuccess ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-rose-600" />}
            <span className="text-sm font-bold">{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
              Buyer Portal
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Direct Payments
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Payments
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
            Manage your payments, payment methods, refunds, and disputes.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10">
          <button
            onClick={() => setDisputeModalOpen(true)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-2xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <AlertCircle className="w-4 h-4" />
            <span>Raise Dispute</span>
          </button>
          <button
            onClick={loadData}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl transition-all cursor-pointer"
            title="Refresh payment records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Payment Overview', icon: TrendingUp },
          { id: 'transactions', label: `Transactions (${transactions.length})`, icon: CreditCard },
          { id: 'methods', label: 'Payment Methods', icon: Lock },
          { id: 'refunds', label: `Refunds (${refunds.length})`, icon: RefreshCw },
          { id: 'disputes', label: `Disputes (${disputes.length})`, icon: AlertCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Real Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Paid */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Total Paid</span>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-xl">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{overview.totalPaid.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500">Amount actually paid by this buyer</p>
            </div>

            {/* Payments Pending */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Payments Pending</span>
                <div className="p-2 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-xl">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{overview.paymentsPending.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500">Real pending payment amount</p>
            </div>

            {/* Pay on Pickup */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Pay on Pickup</span>
                <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-xl">
                  <Banknote className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{overview.payOnPickup.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500">Real deal amount marked for collection</p>
            </div>

            {/* Protected / Pending */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Protected / Pending</span>
                <div className="p-2 bg-purple-50 dark:bg-purple-950 text-purple-600 rounded-xl">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{overview.protectedPending.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500">Online paid, pending pickup OTP</p>
            </div>
          </div>

          {/* Quick Action Banner */}
          <div className="bg-emerald-50/60 dark:bg-emerald-950/30 p-6 rounded-3xl border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Payment Protection Guarantee
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Online payments are protected in escrow. Funds are eligible for release only after you verify the physical pickup OTP.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/deals')}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
            >
              <span>View Active Deals</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: TRANSACTIONS */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search deals, materials, manufacturers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <CreditCard className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No payment transactions yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Transactions will appear here when you accept and pay for confirmed deals.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Deal</th>
                      <th className="p-4">Manufacturer</th>
                      <th className="p-4">Material</th>
                      <th className="p-4">Quantity</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Pickup Status</th>
                      <th className="p-4">Date</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-bold text-slate-900 dark:text-white">{tx.dealNumber}</td>
                        <td className="p-4 text-slate-700 dark:text-slate-300">{tx.manufacturerName}</td>
                        <td className="p-4 text-slate-900 dark:text-white font-semibold">{tx.materialTitle}</td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{tx.quantity}</td>
                        <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                          ₹{tx.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {tx.paymentMethod === 'PAY_ON_PICKUP' || tx.paymentMethod === 'PAY_AT_PICKUP' ? 'Pay at Pickup' : 'Direct UPI / QR'}
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              tx.paymentStatus === 'PAYMENT_RECEIVED' || tx.paymentStatus === 'Paid'
                                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                : tx.paymentStatus === 'PAY_ON_PICKUP'
                                ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {tx.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{tx.pickupStatus}</td>
                        <td className="p-4 text-slate-500 text-[11px]">
                          {tx.date ? new Date(tx.date).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {tx.paymentStatus !== 'PAYMENT_RECEIVED' && tx.paymentStatus !== 'Paid' && tx.paymentStatus !== 'COMPLETED' && (
                              <button
                                onClick={() => navigate(`/deals?dealId=${tx.dealId}&tab=payment`)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold text-[11px] shadow-sm transition-all cursor-pointer flex items-center gap-1"
                              >
                                <CreditCard className="w-3 h-3" />
                                <span>Pay Now</span>
                              </button>
                            )}
                            <button
                              onClick={() => navigate(`/deals?dealId=${tx.dealId}`)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
                            >
                              View Deal
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PAYMENT METHODS */}
      {activeTab === 'methods' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Direct UPI / QR Payment Option */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 rounded-2xl">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Direct UPI / QR Payment</h3>
                  <p className="text-[11px] text-slate-500">Manufacturer's Verified UPI</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pay directly to the manufacturer using their verified UPI ID or dynamic Deal QR code snapshot. Submit transaction UTR for manufacturer verification.
            </p>
          </div>

          {/* Pay on Pickup Option */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-50 dark:bg-amber-950 text-amber-600 rounded-2xl">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pay on Pickup</h3>
                  <p className="text-[11px] text-slate-500">Direct On-Site Settle</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                SUPPORTED
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              PAYMENT DUE AT PICKUP: Settle on-site with the manufacturer facility via UPI or cash before material loading and OTP verification.
            </p>
          </div>
        </div>
      )}

      {/* TAB 4: REFUNDS */}
      {activeTab === 'refunds' && (
        <div className="space-y-4">
          {refunds.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <RefreshCw className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No refunds yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Any eligible refund requests for cancelled or returned deals will be tracked here.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6">
              {/* Render real refunds */}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DISPUTES */}
      {activeTab === 'disputes' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setDisputeModalOpen(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Raise New Dispute</span>
            </button>
          </div>

          {disputes.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No disputes yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                If you encounter discrepancies in material quality or quantity, submit a dispute to lock settlement funds.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {disputes.map((d) => (
                <div
                  key={d.id}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-rose-600">{d.disputeNumber}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                      {d.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{d.reason}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{d.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DISPUTE SUBMISSION MODAL */}
      <AnimatePresence>
        {disputeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    Raise Payment Dispute
                  </h3>
                </div>
                <button
                  onClick={() => setDisputeModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateDispute} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Select Deal</label>
                  <select
                    value={selectedDealForDispute || ''}
                    onChange={(e) => setSelectedDealForDispute(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
                    required
                  >
                    <option value="">Choose deal to dispute...</option>
                    {transactions.map((tx) => (
                      <option key={tx.dealId} value={tx.dealId}>
                        {tx.dealNumber} — {tx.materialTitle} (₹{tx.amount.toLocaleString('en-IN')})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Dispute Reason</label>
                  <select
                    value={disputeForm.reason}
                    onChange={(e) => setDisputeForm({ ...disputeForm, reason: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold"
                  >
                    <option value="Quality Discrepancy">Quality Discrepancy</option>
                    <option value="Quantity Discrepancy">Quantity / Weight Discrepancy</option>
                    <option value="Wrong Material Loaded">Wrong Material Loaded</option>
                    <option value="Delivery / Pickup Failure">Delivery / Pickup Failure</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Description & Evidence</label>
                  <textarea
                    rows={4}
                    value={disputeForm.description}
                    onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
                    placeholder="Provide details about the issue..."
                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold focus:outline-none focus:border-rose-500"
                    required
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDisputeModalOpen(false)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingDispute}
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-all"
                  >
                    {submittingDispute ? 'Submitting...' : 'Submit Dispute'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BuyerPaymentsPage;
