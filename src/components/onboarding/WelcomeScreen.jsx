import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

export const WelcomeScreen = ({ onStartTour, onSkip }) => {
  return (
    <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 text-white shadow-2xl space-y-8 relative overflow-hidden my-auto max-w-3xl mx-auto">
      {/* Graphic background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Brand Header */}
      <div className="flex items-center gap-3 relative z-10">
        <BrandLogo size="lg" />
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-emerald-400 block">
            Welcome to EcoExchange AI
          </span>
          <span className="text-xs text-slate-400">Enterprise Circular Economy Platform</span>
        </div>
      </div>

      {/* Hero Content */}
      <div className="space-y-4 relative z-10">
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          Transform Industrial Waste Into Valuable Resources
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
          An AI-powered B2B platform connecting manufacturing enterprises, material buyers, and environmental auditors for verified circular material reuse.
        </p>
      </div>

      {/* Feature Badges */}
      <div className="flex items-center gap-3 flex-wrap text-xs text-slate-300 relative z-10 pt-2 border-t border-white/10">
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 font-bold">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          Vector Match Engine
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Escrow Payment Protection
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-4 pt-4 relative z-10 flex-wrap">
        <button
          onClick={onStartTour}
          className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/25"
        >
          <span>Start Product Tour</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={onSkip}
          className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-all border border-white/20"
        >
          Skip to Dashboard
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
