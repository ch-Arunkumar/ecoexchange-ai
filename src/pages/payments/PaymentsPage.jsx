import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  CreditCard,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  RefreshCcw,
  FileText,
  Building2,
  Lock,
  PlusCircle,
  HelpCircle,
  DollarSign,
  QrCode,
  Banknote,
  Send,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { useAuth } from '@/context/AuthContext';

export const PaymentsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // overview, transactions, methods, refunds, disputes
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [error, setError] = useState(null);

  // New Dispute Modal
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [disputeForm, setDisputeForm] = useState({ dealId: '', reason: '', description: '' });
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, isSuccess = true) => {
    setToastMessage({ text: msg, isSuccess });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [txRes, refRes, dispRes] = await Promise.allSettled([
        paymentService.getTransactions(),
        paymentService.getRefunds(),
        paymentService.getDisputes(),
      ]);

      const txList = txRes.status === 'fulfilled' ? txRes.value.data || txRes.value || [] : [];
      const refList = refRes.status === 'fulfilled' ? refRes.value.data || refRes.value || [] : [];
      const dispList = dispRes.status === 'fulfilled' ? dispRes.value.data || dispRes.value || [] : [];

      setTransactions(Array.isArray(txList) ? txList : []);
      setRefunds(Array.isArray(refList) ? refList : []);
      setDisputes(Array.isArray(dispList) ? dispList : []);
    } catch (err) {
      console.warn('Failed to load payment data:', err);
      setError('Unable to load payment records from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalPaidVolume = transactions
    .filter((t) => t.paymentStatus === 'PAYMENT_RECEIVED' || t.paymentStatus === 'Paid')
    .reduce((acc, t) => acc + (parseFloat(t.amount) || 0), 0);

  const protectedEscrowVolume = transactions
    .filter((t) => t.settlementStatus === 'PROTECTED')
    .reduce((acc, t) => acc + (parseFloat(t.amount) || 0), 0);

  const pendingPayOnPickupVolume = transactions
    .filter((t) => t.paymentStatus === 'PAY_ON_PICKUP' || t.paymentStatus === 'PAYMENT_PENDING')
    .reduce((acc, t) => acc + (parseFloat(t.amount) || 0), 0);

  const handleDisputeSubmit = async (e) => {
    e.preventDefault();
    if (!disputeForm.dealId || !disputeForm.reason || !disputeForm.description) {
      showToast('Please fill all required dispute fields.', false);
      return;
    }

    setIsSubmittingDispute(true);
    try {
      await paymentService.createDispute(disputeForm.dealId, disputeForm.reason, disputeForm.description);
      showToast('Dispute submitted successfully. Settlement protected.', true);
      setIsDisputeModalOpen(false);
      setDisputeForm({ dealId: '', reason: '', description: '' });
      fetchData();
    } catch (err) {
      showToast(typeof err === 'string' ? err : err.message || 'Failed to submit dispute.', false);
    } finally {
      setIsSubmittingDispute(false);
    }
  };

  const getStatusBadge = (status) => {
    const s = String(status || '').toUpperCase();
    if (s === 'PAYMENT_RECEIVED' || s === 'PAID' || s === 'RELEASED') {
      return 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    }
    if (s === 'PROTECTED') {
      return 'bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
    }
    if (s === 'PAY_ON_PICKUP' || s === 'PAYMENT_PENDING' || s === 'PENDING') {
      return 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
    }
    if (s === 'DISPUTED' || s === 'REFUNDED') {
      return 'bg-rose-50 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800';
    }
    return 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700';
  };

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>B2B Protected Payments & Transactions | EcoExchange AI</title>
        <meta name="description" content="Manage industrial waste deal payments, double-payment protection, pay on pickup, and escrow settlement." />
      </Helmet>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 border ${
              toastMessage.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-800'
            }`}
          >
            {toastMessage.isSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER BANNER */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2 max-w-3xl">
          <div className="flex items-center gap-2">
            <span className="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-black px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" />
              B2B Protected Payments
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Payments & Settlement Desk
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            Independent tracking of Deal Status, Payment State, Pickup Verification, and Escrow Settlement Protection.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={() => setIsDisputeModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900 text-rose-700 dark:text-rose-300 font-bold border border-rose-200 dark:border-rose-800 text-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <AlertCircle className="w-4 h-4" />
            <span>Raise Dispute</span>
          </button>
          <button
            onClick={fetchData}
            className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
            title="Refresh payment records"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-1">
        {[
          { key: 'overview', label: 'Payment Overview', icon: CreditCard },
          { key: 'transactions', label: `Transactions (${transactions.length})`, icon: FileText },
          { key: 'methods', label: 'Payment Methods', icon: QrCode },
          { key: 'refunds', label: `Refunds (${refunds.length})`, icon: RefreshCcw },
          { key: 'disputes', label: `Disputes (${disputes.length})`, icon: AlertCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-2xl transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          <p className="text-xs font-bold text-slate-500">Loading live payment records from PostgreSQL...</p>
        </div>
      ) : activeTab === 'overview' ? (
        /* OVERVIEW TAB */
        <div className="space-y-8">
          {/* Top 3 Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Settled Volume</span>
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-100 dark:border-emerald-800">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  ₹{totalPaidVolume.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                  Fulfilled & Settled Transactions
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Protected Settlement</span>
                <div className="p-2.5 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-2xl border border-blue-100 dark:border-blue-800">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  ₹{protectedEscrowVolume.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mt-1">
                  Online Paid — Protected Until OTP Pickup
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pay on Pickup Pending</span>
                <div className="p-2.5 bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-100 dark:border-amber-800">
                  <Clock className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">
                  ₹{pendingPayOnPickupVolume.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-1">
                  Due At Warehouse Collection
                </div>
              </div>
            </motion.div>
          </div>

          {/* Double Payment Protection Banner */}
          <div className="bg-gradient-to-r from-emerald-950/40 to-teal-950/40 p-6 rounded-3xl border border-emerald-800/80 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>Authoritative Double Payment Protection Active</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              When a Buyer completes online payment, the transaction is locked in <strong>PROTECTED</strong> escrow state. The Manufacturer portal immediately displays <em>"Online payment received — DO NOT COLLECT AGAIN"</em>. Cash / UPI is only collected if Pay on Pickup was explicitly selected.
            </p>
          </div>
        </div>
      ) : activeTab === 'transactions' ? (
        /* TRANSACTIONS TAB */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
          {transactions.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No transactions yet</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Transactions are recorded in the database when deals are confirmed and payment methods are selected.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Payment #</th>
                    <th className="px-6 py-4">Deal ID</th>
                    <th className="px-6 py-4">Counterparty</th>
                    <th className="px-6 py-4">Method</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Payment Status</th>
                    <th className="px-6 py-4">Settlement</th>
                    <th className="px-6 py-4">Txn Ref</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  {transactions.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-white">{t.paymentNumber}</td>
                      <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400">{t.dealNumber}</td>
                      <td className="px-6 py-4">{t.buyerName} ↔ {t.manufacturerName}</td>
                      <td className="px-6 py-4">
                        <span className="font-semibold">{t.paymentMethod === 'PAY_ONLINE' ? 'Online Gateway' : 'Pay on Pickup'}</span>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-slate-900 dark:text-white">
                        ₹{t.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${getStatusBadge(t.paymentStatus)}`}>
                          {t.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${getStatusBadge(t.settlementStatus)}`}>
                          {t.settlementStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-[11px] text-slate-500">{t.transactionId}</td>
                      <td className="px-6 py-4 text-slate-400">{new Date(t.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'methods' ? (
        /* PAYMENT METHODS TAB */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">UPI & Electronic Transfer</h3>
                  <p className="text-[11px] text-slate-500">Traceable instant bank settlement</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-xs font-extrabold rounded-full border border-emerald-200 dark:border-emerald-800">
                Active / Available
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Standard B2B UPI handles direct bank-to-bank settlements for authorized industrial material procurement up to standard bank limits.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-2xl border border-blue-200 dark:border-blue-800">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Online Payment Gateway</h3>
                  <p className="text-[11px] text-slate-500">Cards, Netbanking & Protected Escrow</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 text-xs font-extrabold rounded-full border border-blue-200 dark:border-blue-800">
                Gateway Protected
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Payment is authorized and held in protected settlement until buyer provides the single-use OTP upon loading verification.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-2xl border border-amber-200 dark:border-amber-800">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Pay on Pickup</h3>
                  <p className="text-[11px] text-slate-500">Warehouse Collection Handover</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 text-xs font-extrabold rounded-full border border-amber-200 dark:border-amber-800">
                Pickup Settlement
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Payment is verified on-site by the manufacturer upon vehicle arrival before the material loading sequence commences.
            </p>
          </div>
        </div>
      ) : activeTab === 'refunds' ? (
        /* REFUNDS TAB */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6">
          {refunds.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <RefreshCcw className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No refunds</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                No active refund requests or cancellations on your account.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {refunds.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold">{r.refund_number}</span>
                    <p className="text-xs text-slate-500 mt-0.5">{r.reason}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">₹{r.amount}</span>
                    <span className={`block text-[10px] font-bold mt-0.5 ${getStatusBadge(r.status)}`}>{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* DISPUTES TAB */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6">
          {disputes.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <AlertCircle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">No disputes</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                All deal settlements and material collections are in good standing with zero open disputes.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {disputes.map((d) => (
                <div key={d.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-rose-600">{d.disputeNumber}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(d.status)}`}>
                      {d.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{d.reason}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{d.description}</p>
                  {d.resolutionNotes && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <strong>Resolution:</strong> {d.resolutionNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* DISPUTE SUBMISSION MODAL */}
      <AnimatePresence>
        {isDisputeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsDisputeModalOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 z-10"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-2xl">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Raise Deal Dispute</h3>
                    <p className="text-xs text-slate-500">Locks settlement and initiates review</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleDisputeSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1">Deal ID *</label>
                  <input
                    type="number"
                    required
                    placeholder="Enter Deal Database ID (e.g. 1)"
                    value={disputeForm.dealId}
                    onChange={(e) => setDisputeForm({ ...disputeForm, dealId: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1">Dispute Reason *</label>
                  <select
                    required
                    value={disputeForm.reason}
                    onChange={(e) => setDisputeForm({ ...disputeForm, reason: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium"
                  >
                    <option value="">Select a reason</option>
                    <option value="Material Specification Mismatch">Material Specification Mismatch</option>
                    <option value="Vehicle Arrived But Material Unavailable">Vehicle Arrived But Material Unavailable</option>
                    <option value="Quantity Discrepancy">Quantity Discrepancy</option>
                    <option value="Missed Scheduled Pickup">Missed Scheduled Pickup</option>
                    <option value="Payment Discrepancy">Payment Discrepancy</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-500 block mb-1">Detailed Description *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Provide detailed facts and context for administrative review..."
                    value={disputeForm.description}
                    onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsDisputeModalOpen(false)}
                    className="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingDispute}
                    className="px-6 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    {isSubmittingDispute ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>Submit Dispute</span>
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

export default PaymentsPage;
