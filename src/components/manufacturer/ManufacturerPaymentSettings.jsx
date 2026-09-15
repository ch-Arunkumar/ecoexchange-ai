import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  QrCode,
  Upload,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Loader2,
  ShieldCheck,
  Building2,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';

export const ManufacturerPaymentSettings = ({ onNotify, onSaveSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState(null);

  const showLocalFeedback = (msg, isSuccess = true) => {
    setFeedbackToast({ text: msg, isSuccess });
    setTimeout(() => setFeedbackToast(null), 4000);
  };

  const [formData, setFormData] = useState({
    businessPaymentName: '',
    displayName: '',
    upiId: '',
    paymentInstructions: 'Pay only the exact amount shown inside the Deal.',
    qrImageUrl: '',
  });

  const [qrPreview, setQrPreview] = useState('');
  const [fileError, setFileError] = useState('');

  // Load existing profile from backend
  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        setLoading(true);
        const res = await paymentService.getCompanyPaymentDetails();
        if (res?.data && isMounted) {
          setFormData({
            businessPaymentName: res.data.businessPaymentName || '',
            displayName: res.data.displayName || '',
            upiId: res.data.upiId || '',
            paymentInstructions: res.data.paymentInstructions || 'Pay only the exact amount shown inside the Deal.',
            qrImageUrl: res.data.qrImageUrl || '',
          });
          setQrPreview(res.data.qrImageUrl || '');
        }
      } catch (err) {
        console.warn('Payment details fetch notice:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Upload or Replace QR File
  const handleQrFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError('');

    // Strict validation: PNG, JPG, JPEG, WEBP <= 5MB
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setFileError('Invalid format. Only PNG, JPG, JPEG, and WEBP image files are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFileError('File size exceeds 5MB limit. Please upload a smaller image.');
      return;
    }

    // Local preview
    const localUrl = URL.createObjectURL(file);
    setQrPreview(localUrl);

    try {
      setUploadingQr(true);
      const res = await paymentService.uploadPaymentQR(file);
      const uploadedUrl = res.data?.qrImageUrl || localUrl;

      setFormData((prev) => ({ ...prev, qrImageUrl: uploadedUrl }));
      setQrPreview(uploadedUrl);
      showLocalFeedback('QR code uploaded successfully to secure storage!', true);

      if (onNotify) {
        onNotify('QR code uploaded successfully to secure storage!', 'success');
      }
    } catch (err) {
      setFileError(err.message || 'Failed to upload QR image.');
      setQrPreview(formData.qrImageUrl || '');
      showLocalFeedback(err.message || 'Failed to upload QR image.', false);
    } finally {
      setUploadingQr(false);
    }
  };

  // Remove QR Code
  const handleRemoveQr = async () => {
    if (!window.confirm('Are you sure you want to remove your payment QR code?')) return;

    try {
      setSaving(true);
      await paymentService.removePaymentQR();
      setFormData((prev) => ({ ...prev, qrImageUrl: '' }));
      setQrPreview('');
      showLocalFeedback('QR code removed successfully.', true);
      if (onNotify) onNotify('QR code removed successfully.', 'success');
    } catch (err) {
      showLocalFeedback(err.message || 'Failed to remove QR code.', false);
      if (onNotify) onNotify(err.message || 'Failed to remove QR code.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // Save full profile
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      await paymentService.updateCompanyPaymentDetails(formData);
      setSavedSuccess(true);
      showLocalFeedback('Payment details saved successfully! Live deal and profile updated.', true);
      if (onNotify) {
        onNotify('Payment details saved successfully! Live deal and profile updated.', 'success');
      }
      if (onSaveSuccess) {
        onSaveSuccess(formData);
      }
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      showLocalFeedback(err.message || 'Failed to save payment details.', false);
      if (onNotify) {
        onNotify(err.message || 'Failed to save payment details.', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center gap-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        <span className="text-xs font-bold">Loading payment settings...</span>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
      {/* Toast Alert Feedback */}
      <AnimatePresence>
        {feedbackToast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold border ${
              feedbackToast.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/70 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            {feedbackToast.isSuccess ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedbackToast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <QrCode className="w-5 h-5" />
            </span>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Manufacturer Payment Details
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure the UPI ID and QR code buyers will use to pay for deals directly.
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Direct Payment Mode</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: UPI & Business Details */}
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                Business / Legal Payment Name
              </label>
              <input
                type="text"
                name="businessPaymentName"
                value={formData.businessPaymentName}
                onChange={handleChange}
                placeholder="e.g. ABC Recycling Industries Pvt Ltd"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <span className="text-[10px] text-slate-400">
                Displayed as the recipient name in buyer deal workspaces.
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                UPI ID (Virtual Payment Address)
              </label>
              <input
                type="text"
                name="upiId"
                value={formData.upiId}
                onChange={handleChange}
                placeholder="e.g. abcrecycling@okaxis"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
              />
              <span className="text-[10px] text-slate-400">
                Buyers can copy this UPI ID directly to make payments.
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                UPI Display Name
              </label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="e.g. ABC Recycling UPI"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                Payment Instructions for Buyers
              </label>
              <textarea
                rows={3}
                name="paymentInstructions"
                value={formData.paymentInstructions}
                onChange={handleChange}
                placeholder="e.g. Pay only the exact amount shown inside the Deal. Enter deal number in remark."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          {/* Right Column: QR Code Upload & Preview */}
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-700 dark:text-slate-300 block">
              UPI QR Code
            </label>

            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center space-y-4">
              {qrPreview ? (
                <div className="space-y-3 flex flex-col items-center">
                  <div className="p-3 bg-white rounded-2xl shadow-md border border-slate-200">
                    <img
                      src={qrPreview}
                      alt="Uploaded Payment QR"
                      className="w-44 h-44 object-contain rounded-xl"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white text-xs font-bold rounded-xl cursor-pointer transition-colors">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        onChange={handleQrFileSelect}
                        className="hidden"
                      />
                      Replace QR
                    </label>

                    <button
                      type="button"
                      onClick={handleRemoveQr}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-900 cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 flex flex-col items-center py-4">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 text-slate-400 shadow-sm border border-slate-200 dark:border-slate-700">
                    <QrCode className="w-12 h-12" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-extrabold text-xs text-slate-700 dark:text-slate-300">
                      Upload your Business UPI QR Code
                    </div>
                    <p className="text-[11px] text-slate-400 max-w-xs">
                      Supports PNG, JPG, JPEG, and WEBP files up to 5MB.
                    </p>
                  </div>

                  <label className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow cursor-pointer flex items-center gap-2 transition-all">
                    {uploadingQr ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{uploadingQr ? 'Uploading...' : 'Select QR Image'}</span>
                    <input
                      type="file"
                      disabled={uploadingQr}
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      onChange={handleQrFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              )}

              {fileError && (
                <div className="text-xs font-bold text-rose-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
              <strong>Important Snapshot Rule:</strong>
              <p>
                When a buyer initiates a deal, your current QR code is permanently snapshotted into that deal. Changing your QR later will only affect future deals.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs rounded-2xl shadow-lg flex items-center gap-2 cursor-pointer transition-all"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : savedSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Saved successfully!</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Payment Details</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManufacturerPaymentSettings;
