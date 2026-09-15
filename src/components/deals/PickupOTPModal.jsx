import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Loader2,
  PackageCheck,
  ArrowRight,
  Clock,
  Info,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';

export const PickupOTPModal = ({ deal, userRole, onClose, onCompleted }) => {
  const normRole = (userRole || '').toLowerCase();
  const isAdmin = normRole === 'admin' || normRole === 'administrator';
  const isBuyerRole = normRole === 'buyer' && !isAdmin;
  const isMfgRole = (normRole === 'manufacturer' || normRole === 'seller') && !isAdmin;

  const [adminActiveTab, setAdminActiveTab] = useState('mfg');
  const [otpInput, setOtpInput] = useState('');
  const [buyerOtp, setBuyerOtp] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Auto-fetch or generate OTP if Buyer opens modal
  useEffect(() => {
    if (isBuyerRole || (isAdmin && adminActiveTab === 'buyer')) {
      handleGenerateBuyerOTP();
    }
  }, [isBuyerRole, adminActiveTab]);

  const handleGenerateBuyerOTP = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await paymentService.generatePickupOTP(deal.dbId || deal.id);
      setBuyerOtp(res.data?.otp || res.otp);
    } catch (err) {
      setError(err.message || 'Failed to generate pickup OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmArrival = async () => {
    setLoading(true);
    setError(null);
    try {
      await paymentService.confirmVehicleArrival(deal.dbId || deal.id);
      setSuccess('Vehicle arrival recorded.');
      if (onCompleted) onCompleted();
    } catch (err) {
      setError(err.message || 'Failed to record vehicle arrival.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmLoaded = async () => {
    setLoading(true);
    setError(null);
    try {
      await paymentService.confirmMaterialLoaded(deal.dbId || deal.id);
      setSuccess('Material loading recorded. Ready for Buyer OTP verification.');
      if (onCompleted) onCompleted();
    } catch (err) {
      setError(err.message || 'Failed to record material loading.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otpInput || otpInput.length !== 6) {
      setError('Please enter the valid 6-digit pickup OTP.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await paymentService.verifyPickupOTP(deal.dbId || deal.id, otpInput);
      setSuccess(res.data?.message || 'Pickup verified successfully! Deal COMPLETED.');
      setTimeout(() => {
        if (onCompleted) onCompleted();
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const showBuyerView = isBuyerRole || (isAdmin && adminActiveTab === 'buyer');
  const showMfgView = isMfgRole || (isAdmin && adminActiveTab === 'mfg');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 z-10"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">Secure Pickup OTP</h3>
              <p className="text-xs text-slate-500">Atomic Material Handover Verification</p>
            </div>
          </div>
        </div>

        {/* Admin Role Switcher */}
        {isAdmin && (
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setAdminActiveTab('mfg')}
              className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
                adminActiveTab === 'mfg' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Manufacturer View
            </button>
            <button
              onClick={() => setAdminActiveTab('buyer')}
              className={`flex-1 py-1.5 rounded-lg transition-colors cursor-pointer ${
                adminActiveTab === 'buyer' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Buyer View (OTP)
            </button>
          </div>
        )}

        {/* Error / Success Alerts */}
        {error && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl flex items-center gap-2 border border-rose-200 dark:border-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* BUYER VIEW: Only Displays Single-Use OTP */}
        {showBuyerView && (
          <div className="space-y-4 text-center">
            <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl flex items-start gap-2.5 text-left text-xs text-blue-900 dark:text-blue-200">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <span>
                Provide this OTP to the <strong>Manufacturer</strong> or <strong>Loading Staff</strong> after inspecting the loaded material. The manufacturer will verify it to complete the handover.
              </span>
            </div>

            {buyerOtp ? (
              <div className="p-6 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border-2 border-dashed border-emerald-500 space-y-2">
                <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">
                  Your Handover OTP
                </span>
                <div className="text-4xl font-mono font-black tracking-widest text-emerald-600 dark:text-emerald-400">
                  {buyerOtp}
                </div>
                <span className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> Valid for 30 minutes
                </span>
              </div>
            ) : (
              <button
                disabled={loading}
                onClick={handleGenerateBuyerOTP}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                <span>Generate Pickup OTP Code</span>
              </button>
            )}
          </div>
        )}

        {/* MANUFACTURER VIEW: Checklist + Enter Buyer's OTP */}
        {showMfgView && (
          <div className="space-y-4">
            <div className="p-3.5 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-2.5 text-left text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                Ask the <strong>Buyer</strong> or their authorized driver for the 6-digit pickup OTP once material loading is complete.
              </span>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-black text-slate-400 block">Fulfillment Checklist</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleConfirmArrival}
                  className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Vehicle Arrived</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleConfirmLoaded}
                  className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  <span>Material Loaded</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleVerifyOTP} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="text-[10px] font-extrabold uppercase text-slate-500 block">
                Enter Buyer's 6-Digit OTP
              </label>
              <input
                type="text"
                maxLength={6}
                required
                placeholder="e.g. 483517"
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center text-2xl font-mono font-bold tracking-widest text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />

              <button
                type="submit"
                disabled={loading || otpInput.length !== 6}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Verify OTP & Complete Deal</span>
              </button>
            </form>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PickupOTPModal;
