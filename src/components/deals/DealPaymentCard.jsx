import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Truck,
  Loader2,
  Clock,
  ExternalLink,
  ArrowRight,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { ManufacturerPaymentSettings } from '@/components/manufacturer/ManufacturerPaymentSettings';

export const DealPaymentCard = ({ deal, userRole, onUpdate }) => {
  const { user } = useAuth();
  const { socket, joinDeal, leaveDeal } = useSocket() || {};
  const isMfg = userRole === 'manufacturer' || userRole === 'admin';
  const isBuyer = userRole === 'buyer' || userRole === 'admin';

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(deal?.payment_method || 'DIRECT_UPI');
  const [utrReference, setUtrReference] = useState('');
  const [claimNotes, setClaimNotes] = useState('');
  const [toast, setToast] = useState(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeDescription, setDisputeDescription] = useState('');
  const [showPaymentSettings, setShowPaymentSettings] = useState(false);

  const showToast = (msg, isSuccess = true) => {
    setToast({ text: msg, isSuccess });
    setTimeout(() => setToast(null), 4500);
  };

  const fetchPayment = async () => {
    if (!deal?.id && !deal?.dbId) return;
    try {
      const res = await paymentService.getDealPayment(deal.dbId || deal.id);
      if (res?.data) {
        setPaymentData(res.data);
        if (res.data.paymentMethod) {
          setSelectedMethod(res.data.paymentMethod);
        }
        if (res.data.reference) {
          setUtrReference(res.data.reference);
        }
      }
    } catch (err) {
      console.warn('Failed to load deal payment:', err.message);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchPayment();

    const dealIdentifier = deal?.id || deal?.dbId;
    if (joinDeal && dealIdentifier) {
      joinDeal(dealIdentifier);
    }

    if (!socket) return;

    const handlePaymentUpdate = (payload) => {
      if (!payload || !payload.dealId || String(payload.dealId) === String(deal?.id || deal?.dbId)) {
        if (payload?.paymentSnapshot) {
          setPaymentData((prev) => (prev ? { ...prev, paymentSnapshot: payload.paymentSnapshot } : prev));
        }
        fetchPayment();
      }
    };

    const handleQrUpdate = () => {
      fetchPayment();
    };

    socket.on('deal:status_changed', handlePaymentUpdate);
    socket.on('deal:status-updated', handlePaymentUpdate);
    socket.on('deal:payment_updated', handlePaymentUpdate);
    socket.on('payment:qr_updated', handleQrUpdate);
    socket.on('payment:profile_updated', handleQrUpdate);

    return () => {
      socket.off('deal:status_changed', handlePaymentUpdate);
      socket.off('deal:status-updated', handlePaymentUpdate);
      socket.off('deal:payment_updated', handlePaymentUpdate);
      socket.off('payment:qr_updated', handleQrUpdate);
      socket.off('payment:profile_updated', handleQrUpdate);
      if (leaveDeal && dealIdentifier) {
        leaveDeal(dealIdentifier);
      }
    };
  }, [deal?.id, deal?.dbId, socket]);

  useEffect(() => {
    setImageLoadError(false);
  }, [paymentData?.paymentSnapshot?.qrImageUrl]);

  const dealTotal = paymentData?.totalAmount || paymentData?.amount || deal?.total_amount || deal?.totalAmount || deal?.subtotal || 0;
  const currentStatus = paymentData?.paymentStatus || deal?.payment_status || 'PENDING';
  const currentMethod = paymentData?.paymentMethod || selectedMethod || 'DIRECT_UPI';
  const snapshot = paymentData?.paymentSnapshot || null;
  const isVerified = currentStatus === 'PAYMENT_VERIFIED';
  const isClaimed = currentStatus === 'PAYMENT_CLAIMED';
  const isPayAtPickup = currentMethod === 'PAY_AT_PICKUP';
  const isDisputed = currentStatus === 'PAYMENT_DISPUTED';

  // Buyer: Choose Payment Method
  const handleSelectMethod = async (method) => {
    setLoading(true);
    try {
      const res = await paymentService.selectPaymentMethod(deal.dbId || deal.id, method);
      showToast(res.data?.message || `Payment method set to ${method}`, true);
      setSelectedMethod(method);
      await fetchPayment();
      if (onUpdate) onUpdate();
    } catch (err) {
      showToast(err.message || 'Failed to select payment method.', false);
    } finally {
      setLoading(false);
    }
  };

  // Buyer: Submit UPI Payment Claim (with UTR)
  const handleClaimPayment = async (e) => {
    e?.preventDefault();
    if (!utrReference.trim()) {
      showToast('Please enter the UPI Transaction Reference / UTR.', false);
      return;
    }
    setLoading(true);
    try {
      const res = await paymentService.claimPayment(deal.dbId || deal.id, utrReference.trim(), claimNotes.trim());
      showToast(res.message || 'Payment claim submitted for verification!', true);
      await fetchPayment();
      if (onUpdate) onUpdate();
    } catch (err) {
      showToast(err.message || 'Failed to submit payment claim.', false);
    } finally {
      setLoading(false);
    }
  };

  // Manufacturer: Confirm Payment Received
  const handleConfirmPayment = async () => {
    setLoading(true);
    try {
      const res = await paymentService.confirmPayment(deal.dbId || deal.id);
      showToast(res.data?.message || 'Payment confirmed received successfully!', true);
      await fetchPayment();
      if (onUpdate) onUpdate();
    } catch (err) {
      showToast(err.message || 'Failed to confirm payment.', false);
    } finally {
      setLoading(false);
    }
  };

  // Manufacturer: Report Payment Not Received
  const handleRejectPayment = async () => {
    const reason = window.prompt('Please provide a reason why payment was not received:', 'Payment not reflected in bank account.');
    if (!reason) return;

    setLoading(true);
    try {
      const res = await paymentService.rejectPayment(deal.dbId || deal.id, reason);
      showToast(res.message || 'Payment marked as not received.', false);
      await fetchPayment();
      if (onUpdate) onUpdate();
    } catch (err) {
      showToast(err.message || 'Failed to reject payment.', false);
    } finally {
      setLoading(false);
    }
  };

  // Raise Dispute
  const handleRaiseDispute = async (e) => {
    e?.preventDefault();
    if (!disputeReason.trim() || !disputeDescription.trim()) {
      showToast('Please provide a dispute reason and description.', false);
      return;
    }
    setLoading(true);
    try {
      await paymentService.createDispute(deal.dbId || deal.id, disputeReason, disputeDescription);
      showToast('Dispute created. Deal completion paused.', false);
      setShowDisputeModal(false);
      await fetchPayment();
      if (onUpdate) onUpdate();
    } catch (err) {
      showToast(err.message || 'Failed to raise dispute.', false);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold border ${
              toast.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/70 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            {toast.isSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Authoritative Deal Amount Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Authoritative Deal Financials
          </span>
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
            ₹{dealTotal.toLocaleString('en-IN')}
          </h3>
          <p className="text-xs text-slate-400">
            {deal?.quantity || paymentData?.quantity || '10'} {paymentData?.quantityUnit || 'Tons'} @ ₹{parseFloat(deal?.price || paymentData?.unitPrice || 0).toLocaleString('en-IN')} / Ton (+ 18% GST)
          </p>
        </div>

        {/* Current Payment Status Badge */}
        <div className="flex flex-col sm:items-end gap-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Payment Status</span>
          <span
            className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 ${
              isVerified
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : isClaimed
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : isPayAtPickup
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : isDisputed
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {isVerified ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Payment Verified
              </>
            ) : isClaimed ? (
              <>
                <Clock className="w-3.5 h-3.5" /> Buyer Claims Payment
              </>
            ) : isPayAtPickup ? (
              <>
                <Truck className="w-3.5 h-3.5" /> Payment Due at Pickup
              </>
            ) : (
              <>
                <CreditCard className="w-3.5 h-3.5" /> Payment Required
              </>
            )}
          </span>
        </div>
      </div>

      {/* Disputed Notice Banner */}
      {isDisputed && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <strong className="text-rose-900 dark:text-rose-200 uppercase font-black tracking-wide">
              Payment Disputed
            </strong>
            <p className="text-rose-800 dark:text-rose-300">
              A dispute has been raised for this deal. Automatic progress and completion are paused until resolved.
            </p>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* BUYER WORKSPACE */}
      {/* ========================================================= */}
      {isBuyer && !isVerified && (
        <div className="space-y-6">
          {/* Method Selection (Only before claim or verified) */}
          {!isClaimed && (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                Choose Payment Method
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Method 1: UPI / QR */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSelectMethod('DIRECT_UPI')}
                  className={`p-5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                    currentMethod === 'DIRECT_UPI'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                      <QrCode className="w-5 h-5" />
                    </div>
                    {currentMethod === 'DIRECT_UPI' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    )}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                      UPI / QR Payment
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Pay directly to Manufacturer using verified UPI ID or QR code.
                    </p>
                  </div>
                </button>

                {/* Method 2: Pay at Pickup */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSelectMethod('PAY_AT_PICKUP')}
                  className={`p-5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                    currentMethod === 'PAY_AT_PICKUP'
                      ? 'border-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/30'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 rounded-xl bg-cyan-100 dark:bg-cyan-900/60 text-cyan-700 dark:text-cyan-300">
                      <Truck className="w-5 h-5" />
                    </div>
                    {currentMethod === 'PAY_AT_PICKUP' && (
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                    )}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                      Pay at Pickup
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      No payment now. Settle directly with Manufacturer when material is physically loaded.
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* UPI Flow Display */}
          {currentMethod === 'DIRECT_UPI' && (
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white text-lg">
                    Payment to Manufacturer
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Pay only the exact Deal amount shown above.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                  Exact Amount: ₹{dealTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Check if Manufacturer has configured QR / UPI */}
              {initialLoading ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-3">
                  <Loader2 className="w-7 h-7 text-emerald-600 animate-spin" />
                  <span className="text-xs text-slate-400 font-medium">Loading manufacturer payment details...</span>
                </div>
              ) : snapshot?.isConfigured ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  {/* Left: Payee Details */}
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-400">Payee</span>
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {snapshot.manufacturerName || snapshot.displayName || 'Manufacturer Partner'}
                      </div>
                    </div>

                    {snapshot.upiId && (
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700 space-y-1">
                        <span className="text-[10px] font-black uppercase text-slate-400">UPI ID</span>
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                            {snapshot.upiId}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(snapshot.upiId)}
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {snapshot.paymentInstructions && (
                      <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200">
                        <strong className="block font-bold mb-0.5">Instructions:</strong>
                        {snapshot.paymentInstructions}
                      </div>
                    )}
                  </div>

                  {/* Right: QR Code Display */}
                  <div className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/40 rounded-3xl border border-slate-200/60 dark:border-slate-700 space-y-3">
                    {snapshot.qrImageUrl ? (
                      imageLoadError ? (
                        <div className="w-48 h-48 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-center space-y-2 border border-slate-200 dark:border-slate-700">
                          <AlertCircle className="w-8 h-8 text-rose-500" />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Payment QR could not be loaded.
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setImageLoadError(false);
                              fetchPayment();
                            }}
                            className="px-3 py-1 text-[11px] font-bold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 rounded-lg cursor-pointer"
                          >
                            Retry
                          </button>
                        </div>
                      ) : (
                        <div className="p-3 bg-white rounded-2xl shadow-md border border-slate-200">
                          <img
                            src={snapshot.qrImageUrl}
                            alt="Manufacturer UPI QR Code"
                            onError={() => setImageLoadError(true)}
                            className="w-48 h-48 object-contain rounded-xl"
                          />
                        </div>
                      )
                    ) : (
                      <div className="w-48 h-48 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold text-xs text-center border border-dashed border-slate-300 dark:border-slate-700 space-y-2">
                        <QrCode className="w-8 h-8 text-slate-400" />
                        <span>Manufacturer has not uploaded a payment QR yet.</span>
                      </div>
                    )}
                    <span className="text-[11px] font-bold text-slate-500 text-center">
                      Scan with any UPI app (GPay, PhonePe, Paytm, BHIM)
                    </span>
                  </div>
                </div>
              ) : (
                /* Empty state: No fake QR */
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
                  <QrCode className="w-10 h-10 text-slate-400 mx-auto" />
                  <div className="space-y-1">
                    <h5 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
                      Manufacturer has not configured UPI payment
                    </h5>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      The manufacturer has not yet provided their UPI ID or QR code. Please choose <strong>Pay at Pickup</strong> to proceed with the deal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectMethod('PAY_AT_PICKUP')}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold rounded-xl shadow cursor-pointer"
                  >
                    Switch to Pay at Pickup
                  </button>
                </div>
              )}

              {/* Payment Claim Action Form */}
              {snapshot?.isConfigured && (
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  {isClaimed ? (
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-amber-600 animate-pulse" />
                        <div>
                          <div className="font-extrabold text-xs text-amber-900 dark:text-amber-200">
                            Payment submitted for verification
                          </div>
                          <div className="text-[11px] text-amber-700 dark:text-amber-400">
                            Reference: <span className="font-mono font-bold">{paymentData?.reference || utrReference}</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500">
                        Awaiting Manufacturer
                      </span>
                    </div>
                  ) : (
                    <form onSubmit={handleClaimPayment} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                            UPI Transaction Reference / UTR Number <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={utrReference}
                            onChange={(e) => setUtrReference(e.target.value)}
                            placeholder="e.g. 423985729104"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                            Notes / Bank Reference (Optional)
                          </label>
                          <input
                            type="text"
                            value={claimNotes}
                            onChange={(e) => setClaimNotes(e.target.value)}
                            placeholder="Optional remark"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <p className="text-[11px] text-slate-400">
                          Clicking informs the Manufacturer you have transferred ₹{dealTotal.toLocaleString('en-IN')}.
                        </p>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-all"
                        >
                          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          <span>I've Made the Payment</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Pay at Pickup Flow Display */}
          {currentMethod === 'PAY_AT_PICKUP' && (
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 dark:text-white text-base">
                    Pay at Pickup Selected
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Status: <strong className="text-cyan-600 dark:text-cyan-400">Payment Due at Pickup</strong>
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-200/60 dark:border-cyan-900/60 text-xs text-cyan-900 dark:text-cyan-200 space-y-2">
                <p>
                  No payment is required right now. You will pay the Manufacturer directly upon vehicle arrival and physical material loading.
                </p>
                <div className="font-bold">
                  Amount to be paid at warehouse: ₹{dealTotal.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* MANUFACTURER WORKSPACE */}
      {/* ========================================================= */}
      {isMfg && !isVerified && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h4 className="font-black text-slate-900 dark:text-white text-lg">
                Payment Verification
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Confirm whether the payment was received into your account.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500">
              Method: <strong className="text-slate-900 dark:text-white">{currentMethod === 'DIRECT_UPI' ? 'UPI / QR' : 'Pay at Pickup'}</strong>
            </span>
          </div>

          {/* UPI Claim Verification */}
          {currentMethod === 'DIRECT_UPI' && (
            <div className="space-y-4">
              {isClaimed ? (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-amber-600 flex items-center gap-1.5">
                      <Clock className="w-4 h-4" /> Buyer Claims Payment
                    </span>
                    <span className="text-xs font-mono font-black text-slate-900 dark:text-white">
                      UTR: {paymentData?.reference || utrReference || 'Submitted'}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    The Buyer claims to have paid <strong>₹{dealTotal.toLocaleString('en-IN')}</strong>. Please verify your bank/UPI statement before confirming.
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleConfirmPayment}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer transition-all"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      <span>Confirm Payment Received</span>
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleRejectPayment}
                      className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-bold text-xs rounded-xl border border-rose-200 dark:border-rose-800 cursor-pointer transition-all"
                    >
                      Payment Not Received
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700 text-xs text-slate-500 space-y-1">
                  <div className="font-bold text-slate-700 dark:text-slate-300">
                    Awaiting Buyer UPI Transfer
                  </div>
                  <p>
                    Buyer has chosen UPI / QR Payment. Once the Buyer makes payment and submits their UTR, you can confirm receipt here.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Pay at Pickup Verification */}
          {currentMethod === 'PAY_AT_PICKUP' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700 space-y-3">
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Payment Collection: Pay at Pickup
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Collect <strong>₹{dealTotal.toLocaleString('en-IN')}</strong> directly from the Buyer's driver/representative when material is physically loaded onto their vehicle.
                </p>

                {(deal?.deal_status === 'MATERIAL_LOADED' || deal?.shipment_status === 'Material Loaded') ? (
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleConfirmPayment}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer transition-all"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      <span>Confirm Payment Received</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] font-bold text-amber-600 dark:text-amber-400 pt-1">
                    Confirm receipt will unlock after material is marked as loaded onto the transport vehicle.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Manufacturer Payment Details (Moved exactly from Settings with full inputs and Save button) */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-black text-slate-800 dark:text-slate-200">
                  Manufacturer Payment QR & UPI Details
                </div>
                <p className="text-[11px] text-slate-500">
                  {snapshot?.isConfigured
                    ? 'Payment details are configured and visible to the Buyer.'
                    : 'Configure your UPI ID and QR code for this deal and future buyers.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentSettings(!showPaymentSettings)}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
              >
                {showPaymentSettings ? 'Close Details' : snapshot?.isConfigured ? 'Edit / Update QR' : 'Configure QR'}
              </button>
            </div>

            {/* If configured and collapsed, show active summary */}
            {!showPaymentSettings && snapshot?.isConfigured && (
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {snapshot.qrImageUrl ? (
                    <img
                      src={snapshot.qrImageUrl}
                      alt="Active QR"
                      className="w-12 h-12 object-contain rounded-lg border border-emerald-300 bg-white p-0.5"
                    />
                  ) : (
                    <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900 text-emerald-700">
                      <QrCode className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-black text-emerald-900 dark:text-emerald-200">
                      {snapshot.displayName || snapshot.manufacturerName || 'Active Payment Profile'}
                    </div>
                    <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                      UPI: {snapshot.upiId || 'Configured'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Live on Buyer Side</span>
                </div>
              </div>
            )}

            {/* Expandable Manufacturer Payment Settings */}
            {(showPaymentSettings || !snapshot?.isConfigured) && (
              <ManufacturerPaymentSettings
                onNotify={(msg, type) => {
                  showToast(msg, type === 'success');
                  fetchPayment();
                  if (onUpdate) onUpdate();
                }}
                onSaveSuccess={() => {
                  setShowPaymentSettings(false);
                  fetchPayment();
                  if (onUpdate) onUpdate();
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* VERIFIED STATE (Visible to both sides) */}
      {/* ========================================================= */}
      {isVerified && (
        <div className="bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-6 sm:p-8 rounded-3xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500 text-white shadow-md">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-emerald-950 dark:text-emerald-100 text-lg">
                Payment Verified
              </h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Amount ₹{dealTotal.toLocaleString('en-IN')} confirmed received. NO PAYMENT DUE AT PICKUP.
                {paymentData?.verifiedAt && ` (Confirmed: ${new Date(paymentData.verifiedAt).toLocaleString()})`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/50 border border-emerald-200 dark:border-emerald-900">
              <span className="text-[10px] font-black uppercase text-slate-400">Total Confirmed</span>
              <div className="font-extrabold text-emerald-700 dark:text-emerald-300 text-sm">
                ₹{dealTotal.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/50 border border-emerald-200 dark:border-emerald-900">
              <span className="text-[10px] font-black uppercase text-slate-400">Method</span>
              <div className="font-extrabold text-slate-800 dark:text-slate-200 text-sm">
                {currentMethod === 'DIRECT_UPI' ? 'Direct UPI / QR' : 'Pay at Pickup'}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/70 dark:bg-slate-900/50 border border-emerald-200 dark:border-emerald-900">
              <span className="text-[10px] font-black uppercase text-slate-400">Reference / UTR</span>
              <div className="font-mono font-bold text-slate-800 dark:text-slate-200 text-sm truncate">
                {paymentData?.reference || 'Confirmed at Warehouse'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Activity Audit Trail */}
      {paymentData?.activity && paymentData.activity.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
          <h5 className="text-xs font-black uppercase text-slate-400 tracking-wider">
            Payment Activity Log
          </h5>
          <div className="space-y-2">
            {paymentData.activity.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between text-xs py-2 border-b border-slate-100 dark:border-slate-800 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">{act.event}</span>
                  <span className="text-[10px] text-slate-400">({act.role})</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {new Date(act.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md p-6 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="font-black text-slate-900 dark:text-white text-base">
              Raise Payment Dispute
            </h4>
            <p className="text-xs text-slate-500">
              This will pause the deal completion and flag it for administrator review.
            </p>

            <form onSubmit={handleRaiseDispute} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Reason (e.g. Paid but Manufacturer denies receipt)"
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <textarea
                required
                rows={3}
                placeholder="Details of transaction, UTR, bank statement timestamps..."
                value={disputeDescription}
                onChange={(e) => setDisputeDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white bg-transparent"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDisputeModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow"
                >
                  Submit Dispute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dispute trigger footer */}
      {!isVerified && !isDisputed && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowDisputeModal(true)}
            className="text-[11px] font-bold text-slate-400 hover:text-rose-500 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Having an issue? Raise Payment Dispute</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default DealPaymentCard;
