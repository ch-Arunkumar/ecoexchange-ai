import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ShieldCheck,
  Star,
  MapPin,
  Calendar,
  MessageSquare,
  Handshake,
  Bookmark,
  Check,
  Award,
} from 'lucide-react';

export const CompanyHero = ({ company }) => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl transition-colors">
      {/* Top Graphic Banner */}
      <div className="h-44 sm:h-56 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 relative p-6 flex items-end justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 hidden sm:flex items-center gap-2 text-white/80 text-xs font-bold bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20">
          <Award className="w-4 h-4 text-emerald-400" />
          <span>EcoExchange Verified Tier-1 Enterprise</span>
        </div>
      </div>

      {/* Hero Content Section */}
      <div className="px-6 sm:px-8 pb-8 pt-0 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-14 sm:-mt-16 mb-6">
          {/* Logo & Company Title */}
          <div className="flex items-end gap-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-slate-900 border-4 ring-4 ring-slate-100 dark:ring-slate-800/60 border-white dark:border-slate-900 flex items-center justify-center text-white text-3xl font-black shadow-2xl shrink-0">
              <Building2 className="w-12 h-12 text-emerald-500" />
            </div>

            <div className="space-y-1.5 pb-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {company.name}
                </h1>
                <span className="bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 text-[11px] font-black px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Verified
                </span>
              </div>

              <div className="flex items-center gap-4 flex-wrap text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {company.industry}
                </span>
                <span className="flex items-center gap-1 font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {company.rating} ({company.reviewCount} Reviews)
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {company.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Member since {company.memberSince}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap self-start md:self-end">
            <button
              onClick={() => navigate('/manufacturer/messages')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-all shadow-xs"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Message Company</span>
            </button>

            <button
              onClick={() => navigate('/deals')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-extrabold transition-all shadow-md shadow-emerald-500/20"
            >
              <Handshake className="w-4 h-4" />
              <span>Start Deal</span>
            </button>

            <button
              onClick={() => setSaved(!saved)}
              className={`p-2.5 rounded-2xl border transition-all ${
                saved
                  ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
              title="Save Company"
            >
              {saved ? <Check className="w-4 h-4 text-emerald-500" /> : <Bookmark className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyHero;
