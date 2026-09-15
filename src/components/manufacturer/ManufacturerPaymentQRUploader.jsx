import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Upload,
  AlertCircle,
  Trash2,
  Loader2,
} from 'lucide-react';
import { paymentService } from '@/services/paymentService';

export const ManufacturerPaymentQRUploader = ({ onUploadSuccess, onRemoveSuccess }) => {
  const [uploadingQr, setUploadingQr] = useState(false);
  const [removingQr, setRemovingQr] = useState(false);
  const [qrPreview, setQrPreview] = useState('');
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      try {
        const res = await paymentService.getCompanyPaymentDetails();
        if (res?.data?.qrImageUrl && isMounted) {
          setQrPreview(res.data.qrImageUrl);
        }
      } catch (err) {
        console.warn('Payment QR fetch notice:', err.message);
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, []);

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
      setQrPreview(uploadedUrl);

      if (onUploadSuccess) {
        onUploadSuccess(uploadedUrl);
      }
    } catch (err) {
      setFileError(err.message || 'Failed to upload QR image.');
      setQrPreview('');
    } finally {
      setUploadingQr(false);
    }
  };

  // Remove QR Code
  const handleRemoveQr = async () => {
    if (!window.confirm('Are you sure you want to remove your payment QR code?')) return;

    try {
      setRemovingQr(true);
      await paymentService.removePaymentQR();
      setQrPreview('');
      if (onRemoveSuccess) onRemoveSuccess();
    } catch (err) {
      setFileError(err.message || 'Failed to remove QR code.');
    } finally {
      setRemovingQr(false);
    }
  };

  return (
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
                disabled={removingQr}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-900 cursor-pointer flex items-center gap-1"
              >
                {removingQr ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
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
  );
};

export default ManufacturerPaymentQRUploader;
