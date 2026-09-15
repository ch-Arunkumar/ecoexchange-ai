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
  Building2,
  Lock,
  Search,
  Filter,
  DollarSign,
  Banknote,
  ArrowUpRight,
  Sparkles,
  ArrowDownLeft,
  Calendar,
  Wallet,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';

export const ManufacturerPaymentsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket() || {};

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({
    totalSales: 0,
    paymentsReceived: 0,
    paymentsPending: 0,
    payOnPickup: 0,
    settlementEligible: 0,
    transactionsCount: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [toast, setToast] = useState(null);

  const showToast = (msg, isSuccess = true) => {
    setToast({ text: msg, isSuccess });
    setTimeout(() => setToast(null), 4500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [ovRes, txRes, setRes, dispRes] = await Promise.allSettled([
        paymentService.getOverview(),
        paymentService.getTransactions(),
        paymentService.getSettlements(),
        paymentService.getDisputes(),
      ]);

      if (ovRes.status === 'fulfilled' && ovRes.value?.data) {
        setOverview(ovRes.value.data);
      }
      if (txRes.status === 'fulfilled' && txRes.value?.data) {
        setTransactions(txRes.value.data);
      }
      if (setRes.status === 'fulfilled' && setRes.value?.data) {
        setSettlements(setRes.value.data);
      }
      if (dispRes.status === 'fulfilled' && dispRes.value?.data) {
        setDisputes(dispRes.value.data);
      }
    } catch (err) {
      console.warn('⚠️ Error fetching manufacturer payments:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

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

  const incomingPayments = useMemo(() => {
    return transactions.filter(
      (t) => t.paymentStatus === 'PAYMENT_RECEIVED' || t.paymentStatus === 'Paid'
    );
  }, [transactions]);

  const pendingPayments = useMemo(() => {
    return transactions.filter(
      (t) =>
        t.paymentStatus === 'PAYMENT_PENDING' ||
        t.paymentStatus === 'PAY_ON_PICKUP' ||
        t.paymentStatus === 'NOT_PAID' ||
        t.paymentStatus === 'PAYMENT_FAILED'
    );
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        t.dealNumber?.toLowerCase().includes(q) ||
        t.materialTitle?.toLowerCase().includes(q) ||
        t.buyerName?.toLowerCase().includes(q);

      if (filterStatus === 'ALL') return matchesSearch;
      if (filterStatus === 'RECEIVED') return matchesSearch && (t.paymentStatus === 'PAYMENT_RECEIVED' || t.paymentStatus === 'Paid');
      if (filterStatus === 'PENDING') return matchesSearch && (t.paymentStatus === 'PAYMENT_PENDING' || t.paymentStatus === 'NOT_PAID');
      if (filterStatus === 'PICKUP') return matchesSearch && t.paymentStatus === 'PAY_ON_PICKUP';
      if (filterStatus === 'DISPUTED') return matchesSearch && t.paymentStatus === 'DISPUTED';
      return matchesSearch;
    });
  }, [transactions, searchTerm, filterStatus]);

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
            <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 uppercase tracking-wider">
              Manufacturer Portal
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              Receivables Desk
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Payments & Receivables
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
            Track incoming payments, pending collections, and settlement status.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10">
          <button
            onClick={() => navigate('/deals')}
            className="px-4 py-2.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs rounded-2xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>View All Deals</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
          <button
            onClick={loadData}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-2xl transition-all cursor-pointer"
            title="Refresh receivables records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'incoming', label: `Incoming Payments (${incomingPayments.length})`, icon: ArrowDownLeft },
          { id: 'pending', label: `Pending Collections (${pendingPayments.length})`, icon: Clock },
          { id: 'settlements', label: `Settlements (${settlements.length})`, icon: ShieldCheck },
          { id: 'history', label: `Transaction History (${transactions.length})`, icon: CreditCard },
          { id: 'bank', label: 'Settlement Account', icon: Wallet },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Total Sales */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Sales</span>
              <div className="text-xl font-black text-slate-900 dark:text-white">
                ₹{overview.totalSales.toLocaleString('en-IN')}
              </div>
              <p className="text-[10px] text-slate-500">Value of paid deals</p>
            </div>

            {/* Payments Received */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Payments Received</span>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                ₹{overview.paymentsReceived.toLocaleString('en-IN')}
              </div>
              <p className="text-[10px] text-slate-500">Amount actually received</p>
            </div>

            {/* Payments Pending */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Payments Pending</span>
              <div className="text-xl font-black text-amber-600 dark:text-amber-400">
                ₹{overview.paymentsPending.toLocaleString('en-IN')}
              </div>
              <p className="text-[10px] text-slate-500">Awaiting buyer payment</p>
            </div>

            {/* Pay on Pickup */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pay on Pickup</span>
              <div className="text-xl font-black text-blue-600 dark:text-blue-400">
                ₹{overview.payOnPickup.toLocaleString('en-IN')}
              </div>
              <p className="text-[10px] text-slate-500">Due at physical collection</p>
            </div>

            {/* Settlement Eligible */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Settlement Eligible</span>
              <div className="text-xl font-black text-purple-600 dark:text-purple-400">
                ₹{overview.settlementEligible.toLocaleString('en-IN')}
              </div>
              <p className="text-[10px] text-slate-500">OTP verified, eligible for release</p>
            </div>
          </div>

          {/* Double-Payment Rule Alert Banner */}
          <div className="bg-blue-50/60 dark:bg-blue-950/30 p-6 rounded-3xl border border-blue-200 dark:border-blue-800 space-y-2">
            <div className="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-extrabold text-xs">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <span>Receivables Protection & Fulfillment Verification</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              When a Buyer completes a direct UPI/QR payment, you can review their claimed transaction reference inside the Deal to confirm receipt. For Pay at Pickup, collect payment directly from the driver upon physical material loading before completing the single-use handover OTP.
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: INCOMING PAYMENTS */}
      {activeTab === 'incoming' && (
        <div className="space-y-4">
          {incomingPayments.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <ArrowDownLeft className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No incoming payments yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Verified payments from buyers for your confirmed deals will appear here.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Buyer</th>
                      <th className="p-4">Deal</th>
                      <th className="p-4">Material</th>
                      <th className="p-4">Quantity</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Pickup Status</th>
                      <th className="p-4">Settlement Status</th>
                      <th className="p-4">Payment Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {incomingPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-bold text-slate-900 dark:text-white">{p.buyerName}</td>
                        <td className="p-4 font-semibold text-blue-600">{p.dealNumber}</td>
                        <td className="p-4 text-slate-900 dark:text-white">{p.materialTitle}</td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{p.quantity}</td>
                        <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                          ₹{p.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {p.paymentMethod === 'PAY_ON_PICKUP' || p.paymentMethod === 'PAY_AT_PICKUP' ? 'Pay at Pickup' : 'Direct UPI / QR'}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            {p.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{p.pickupStatus}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                            {p.settlementStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 text-[11px]">
                          {p.date ? new Date(p.date).toLocaleDateString() : 'N/A'}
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

      {/* TAB 3: PENDING PAYMENTS */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingPayments.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <Clock className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No pending payments.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                All confirmed deals have completed payment or no active collections are awaiting.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Buyer</th>
                      <th className="p-4">Deal</th>
                      <th className="p-4">Material</th>
                      <th className="p-4">Amount Due</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Pickup Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {pendingPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-bold text-slate-900 dark:text-white">{p.buyerName}</td>
                        <td className="p-4 font-semibold text-blue-600">{p.dealNumber}</td>
                        <td className="p-4 text-slate-900 dark:text-white">{p.materialTitle}</td>
                        <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                          ₹{p.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {p.paymentMethod === 'PAY_ON_PICKUP' ? 'Pay on Pickup' : 'Online Gateway'}
                          </span>
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              p.paymentStatus === 'PAY_ON_PICKUP'
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {p.paymentStatus === 'PAY_ON_PICKUP' ? 'PAYMENT DUE AT PICKUP' : p.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{p.pickupStatus}</td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => navigate(`/deals?dealId=${p.dealId}`)}
                            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 rounded-xl font-bold text-[11px] transition-all cursor-pointer"
                          >
                            Open Deal
                          </button>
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

      {/* TAB 4: SETTLEMENTS */}
      {activeTab === 'settlements' && (
        <div className="space-y-4">
          {settlements.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No settlements yet.</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Completed transactions with verified pickup OTP will transition into settlement eligibility.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Deal</th>
                      <th className="p-4">Buyer</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Pickup Status</th>
                      <th className="p-4">Verification</th>
                      <th className="p-4">Settlement Status</th>
                      <th className="p-4">Settlement Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {settlements.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-bold text-slate-900 dark:text-white">{s.dealNumber}</td>
                        <td className="p-4 text-slate-700 dark:text-slate-300">{s.buyerName}</td>
                        <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                          ₹{s.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {s.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{s.pickupStatus}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              s.verificationStatus === 'VERIFIED'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {s.verificationStatus}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                            {s.settlementStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 text-[11px]">
                          {s.settlementDate ? new Date(s.settlementDate).toLocaleDateString() : 'Pending'}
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

      {/* TAB 5: TRANSACTION HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {['ALL', 'RECEIVED', 'PENDING', 'PICKUP', 'DISPUTED'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterStatus(f)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-[10px] whitespace-nowrap transition-all cursor-pointer ${
                    filterStatus === f
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <CreditCard className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No payment transactions yet.</h3>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-4">Transaction ID</th>
                      <th className="p-4">Deal</th>
                      <th className="p-4">Buyer</th>
                      <th className="p-4">Material</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 font-mono font-bold text-slate-700 dark:text-slate-300">{tx.transactionId}</td>
                        <td className="p-4 font-semibold text-blue-600">{tx.dealNumber}</td>
                        <td className="p-4 text-slate-900 dark:text-white font-bold">{tx.buyerName}</td>
                        <td className="p-4 text-slate-700 dark:text-slate-300">{tx.materialTitle}</td>
                        <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                          ₹{tx.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="p-4 text-slate-600 dark:text-slate-400">{tx.paymentMethod}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {tx.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 text-[11px]">
                          {tx.date ? new Date(tx.date).toLocaleDateString() : 'N/A'}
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

      {/* TAB 6: SETTLEMENT ACCOUNT DETAILS */}
      {activeTab === 'bank' && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm max-w-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 rounded-2xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Settlement & Payout Configuration
              </h3>
              <p className="text-xs text-slate-500">Configured enterprise settlement account</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/50 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-500">Settlement Status:</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                Setup Required
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Settlement account setup required. Payouts for verified deals will be disbursed according to your company banking credentials once onboarding verification is finalized.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManufacturerPaymentsPage;
