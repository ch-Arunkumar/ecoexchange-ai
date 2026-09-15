import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, ShieldCheck, Printer, Check } from 'lucide-react';
import { pdfGeneratorService } from '@/services/pdfGeneratorService';

export const InvoicePreview = ({ deal }) => {
  const [downloaded, setDownloaded] = useState(false);
  const invNumber = deal?.invoiceNumber || (deal?.dbId ? `INV-2026-${deal.dbId}` : 'INV-2026-001');
  const unitPrice = parseFloat(deal?.price || 0);
  const rawQty = parseFloat(deal?.rawQuantity || (deal?.quantity ? String(deal.quantity).replace(/[^0-9.]/g, '') : 0)) || 1;
  const subtotal = deal?.subtotal || (rawQty * unitPrice) || 0;
  const gstRate = 0.18;
  const gst = Math.round(subtotal * gstRate);
  const total = subtotal + gst;

  const handleDownload = () => {
    pdfGeneratorService.generateTaxInvoice(deal);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Official Deal Invoice
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tax invoice generated automatically from verified deal record.
            </p>
          </div>
        </div>

        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-extrabold transition-all shadow-sm cursor-pointer"
        >
          {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          <span>{downloaded ? 'Downloaded PDF' : 'Download PDF'}</span>
        </button>
      </div>


      {/* Invoice Details Card */}
      <div className="bg-slate-50/80 dark:bg-slate-800/40 p-6 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Invoice Number
            </span>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white">
              {invNumber}
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Issued: {deal?.createdDate || 'Recent'}
            </span>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Deal Status
            </span>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-600 dark:text-emerald-400 sm:justify-end">
              <CheckCircle2 className="w-4 h-4" />
              <span>{deal?.status || 'Confirmed'}</span>
            </div>
          </div>
        </div>

        {/* Addresses Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
              Seller (Manufacturer)
            </span>
            <div className="font-extrabold text-slate-900 dark:text-white">
              {deal?.manufacturer || 'Verified Manufacturer'}
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              Pickup Facility: {deal?.pickupAddress || 'Manufacturer Loading Dock'}
            </div>
          </div>

          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
              Buyer (Purchaser)
            </span>
            <div className="font-extrabold text-slate-900 dark:text-white">
              {deal?.buyer || 'Authorized Buyer'}
            </div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              Destination: {deal?.destination || 'Buyer Procurement Facility'}
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase text-[10px]">
                <th className="py-2">Item Description</th>
                <th className="py-2">Qty</th>
                <th className="py-2">Unit Price</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
              <tr>
                <td className="py-3 font-extrabold text-slate-900 dark:text-white">
                  {deal?.material || 'Industrial Feedstock'}
                </td>
                <td className="py-3 text-slate-600 dark:text-slate-300">
                  {deal?.quantity || `${rawQty} Tons`}
                </td>
                <td className="py-3 text-slate-600 dark:text-slate-300">
                  ₹{unitPrice.toLocaleString()} / Ton
                </td>
                <td className="py-3 text-right font-extrabold text-slate-900 dark:text-white">
                  ₹{subtotal.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Totals Breakdown */}
        <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Subtotal</span>
            <span className="font-bold text-slate-900 dark:text-white">₹{subtotal.toLocaleString()}</span>
          </div>

          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>GST (18%)</span>
            <span className="font-bold text-slate-900 dark:text-white">₹{gst.toLocaleString()}</span>
          </div>

          <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-black text-slate-900 dark:text-white">
            <span>Grand Total</span>
            <span className="text-emerald-600 dark:text-emerald-400">₹{total.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
