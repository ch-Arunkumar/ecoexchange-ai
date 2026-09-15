import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  MapPin,
  Sparkles,
  FileText,
  Mail,
  Phone,
  Globe,
  Tag,
  Download,
  Eye,
  ExternalLink,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ChevronRight,
} from 'lucide-react';

export const ChatRightPanel = ({ conversation, onPdfPreview, onImagePreview }) => {
  const [activeTab, setActiveTab] = useState('company');

  if (!conversation) return null;

  const sharedFiles = [
    { id: 1, name: 'Fe99_Purity_Certification.pdf', size: '2.4 MB', date: 'Jul 20, 2026', type: 'pdf' },
    { id: 2, name: 'Warehouse_Yard_Photo.jpg', size: '1.8 MB', date: 'Jul 18, 2026', type: 'image', url: 'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=600&q=80' },
    { id: 3, name: 'Material_Safety_Data_Sheet.pdf', size: '3.1 MB', date: 'Jul 15, 2026', type: 'pdf' },
  ];

  const recentDeals = [
    { id: 'D-901', material: 'Scrap Steel 12T', price: '₹48,500', status: 'In Progress', date: 'Jul 20, 2026' },
    { id: 'D-842', material: 'Recycled Aluminum 8T', price: '₹34,000', status: 'Completed', date: 'Jun 14, 2026' },
    { id: 'D-710', material: 'Copper Wire Scrap 5T', price: '₹1,12,000', status: 'Completed', date: 'May 02, 2026' },
  ];

  const recentMaterials = [
    { id: 'M-1', name: 'High Grade Steel Scrap Fe99', volume: '50 Tons', price: '₹48,500/T' },
    { id: 'M-2', name: 'Industrial Scrap Aluminum', volume: '25 Tons', price: '₹1,45,000/T' },
    { id: 'M-3', name: 'Clean Copper Wire Scrap', volume: '10 Tons', price: '₹1,12,000/T' },
  ];

  return (
    <div className="h-full bg-white dark:bg-slate-900 border-l border-slate-200/80 dark:border-slate-800 p-5 flex flex-col space-y-5 overflow-y-auto custom-scrollbar transition-colors">
      {/* Header Profile Badge */}
      <div className="text-center pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="relative inline-block mb-3">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black text-2xl flex items-center justify-center shadow-lg mx-auto">
            {conversation.avatar || conversation.buyerName?.[0] || 'C'}
          </div>
          <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
        </div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
          {conversation.company || 'XYZ Steel Pvt Ltd'}
        </h3>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
          Contact: {conversation.buyerName}
        </p>

        <div className="flex items-center justify-center gap-1.5 mt-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Enterprise
          </span>
        </div>
      </div>

      {/* Tabs Selection */}
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1">
        {[
          { key: 'company', label: 'Company' },
          { key: 'contact', label: 'Contact' },
          { key: 'files', label: 'Files' },
          { key: 'deals', label: 'Deals' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-xl transition-all ${
              activeTab === tab.key
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: COMPANY INFORMATION */}
      {activeTab === 'company' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/80 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Industry Sector</span>
                <span className="font-bold">Heavy Metal Manufacturing & Recycling</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Location</span>
                <span className="font-semibold">{conversation.location || 'Hyderabad, Telangana, India'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Globe className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Official Site</span>
                <a
                  href="https://xyzsteel.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <span>xyzsteel.com</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* AI Score Badge */}
          <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                AI Match Suitability
              </span>
              <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2.5 py-0.5 rounded-lg">
                {conversation.aiScore || '98%'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Chemical purity and furnace grade parameters align perfectly for high-tier industrial scrap recycling.
            </p>
          </div>

          {/* Recent Materials section */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 block uppercase tracking-wider text-[10px]">
              Available Materials
            </span>
            <div className="space-y-2">
              {recentMaterials.map((mat) => (
                <div key={mat.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/60 text-xs flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white text-[11px]">{mat.name}</h5>
                    <span className="text-[10px] text-slate-400 font-medium">Lot Volume: {mat.volume}</span>
                  </div>
                  <span className="font-black text-emerald-600 dark:text-emerald-400 text-xs">{mat.price}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: CONTACT DETAILS */}
      {activeTab === 'contact' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/80 space-y-3 text-xs">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">EMAIL</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">procurement@xyzsteel.com</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">PHONE</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">+91 98765 43210</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="text-[10px] text-slate-400 block font-bold">ONBOARDING DATE</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Jan 14, 2026 (Verified Partner)</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: SHARED FILES */}
      {activeTab === 'files' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-slate-400">Attachments ({sharedFiles.length})</span>
          </div>

          <div className="space-y-2">
            {sharedFiles.map((file) => (
              <div
                key={file.id}
                className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/80 text-xs flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-rose-500 flex-shrink-0" />
                  <div className="min-w-0">
                    <h5 className="font-bold text-slate-900 dark:text-white truncate text-[11px]">{file.name}</h5>
                    <span className="text-[10px] text-slate-400 block">{file.size} • {file.date}</span>
                  </div>
                </div>

                <button
                  onClick={() => file.type === 'pdf' ? onPdfPreview && onPdfPreview(file) : onImagePreview && onImagePreview(file.url)}
                  className="p-1.5 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:text-emerald-600 shadow-2xs"
                  title="View file"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 4: RECENT DEALS */}
      {activeTab === 'deals' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <div className="space-y-2">
            {recentDeals.map((deal) => (
              <div
                key={deal.id}
                className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/80 text-xs space-y-1.5"
              >
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[10px] text-slate-400 font-bold">{deal.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      deal.status === 'Completed'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {deal.status}
                  </span>
                </div>
                <div className="flex justify-between items-center font-bold text-slate-900 dark:text-white">
                  <span>{deal.material}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{deal.price}</span>
                </div>
                <div className="text-[10px] text-slate-400">{deal.date}</div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ChatRightPanel;
