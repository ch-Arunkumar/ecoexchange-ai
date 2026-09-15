import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, CheckCircle2, Upload, FileCheck, Eye, Download, X, Award, Clock, FileText, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const BusinessVerification = ({ company, onUpload }) => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  const [uploadDocType, setUploadDocType] = useState('GST Certificate');
  const [uploadedDocs, setUploadedDocs] = useState(() => {
    try {
      const saved = localStorage.getItem(`eco_docs_${user?.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [previewDoc, setPreviewDoc] = useState(null);

  const isUserVerified = Boolean(user?.is_verified || user?.isVerified);
  const companyStatus = company?.status || company?.verification_status || (isUserVerified ? 'Verified' : 'Pending Verification');
  const hasGst = Boolean(company?.gst && company?.gst !== 'Not provided' && company?.gst.trim().length > 0);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const newDoc = {
        id: `doc_${Date.now()}`,
        title: uploadDocType,
        fileName: file.name,
        fileSize: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'Submitted for Review',
      };

      const updated = [newDoc, ...uploadedDocs];
      setUploadedDocs(updated);
      try {
        localStorage.setItem(`eco_docs_${user?.id}`, JSON.stringify(updated));
      } catch (err) {}

      if (onUpload) onUpload(`Uploaded ${uploadDocType}: ${file.name}`);
      e.target.value = '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6 transition-colors"
    >
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,image/*" className="hidden" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Compliance & Identity Verification
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Verify official entity identity, GSTIN registration & statutory compliance documentation
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isUserVerified ? (
            <span className="px-3.5 py-1 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-black flex items-center gap-1.5 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Account Verified
            </span>
          ) : (
            <span className="px-3.5 py-1 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full text-xs font-black flex items-center gap-1.5 shadow-2xs">
              <Clock className="w-4 h-4 text-amber-600" />
              Pending Verification
            </span>
          )}
        </div>
      </div>

      {/* Status Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            User Account Status
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            {isUserVerified ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Verified User</span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 text-amber-500" />
                <span>Verification Underway</span>
              </>
            )}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Identity authenticated via platform database</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Entity Registration
          </span>
          <p className="text-sm font-bold text-slate-900 dark:text-white">{companyStatus}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{company?.name || user?.company_name || 'Organization'}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            GSTIN on File
          </span>
          <p className="text-sm font-bold font-mono text-slate-900 dark:text-white">
            {hasGst ? company.gst : 'Not provided'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {hasGst ? 'Provided by user in profile' : 'Add in Company Profile if applicable'}
          </p>
        </div>
      </div>

      {/* Upload New Document Box */}
      <div className="p-5 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">Upload Statutory Verification Document</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">PDF, JPG, or PNG format up to 10 MB (GST cert, incorporation deed, pollution consent)</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={uploadDocType}
            onChange={(e) => setUploadDocType(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="GST Certificate">GST Certificate</option>
            <option value="Business Registration License">Business License</option>
            <option value="SPCB Consent / Pollution License">SPCB Consent</option>
            <option value="ISO 14001 / Environmental Certificate">ISO Certificate</option>
          </select>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Select File</span>
          </button>
        </div>
      </div>

      {/* Uploaded Documents List */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Uploaded Verification Records ({uploadedDocs.length})
        </h4>

        {uploadedDocs.length === 0 ? (
          <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-center space-y-2">
            <FileText className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">No verification documents uploaded yet</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Upload your corporate registration or GST certificate above for expedited trade verification.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {uploadedDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <div className="min-w-0">
                    <h5 className="font-bold text-slate-900 dark:text-white truncate">{doc.title}</h5>
                    <p className="text-[11px] text-slate-400 truncate">{doc.fileName} • {doc.fileSize}</p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800 flex-shrink-0">
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default BusinessVerification;
