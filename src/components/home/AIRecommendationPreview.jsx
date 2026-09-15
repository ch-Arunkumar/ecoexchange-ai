import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  MapPin,
  Building2,
  Package,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Truck,
  Leaf,
  Loader2,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export const AIRecommendationPreview = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const handleAnalyze = () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setHasAnalyzed(true);
    }, 2000);
  };

  const handleReset = () => {
    setHasAnalyzed(false);
    setIsAnalyzing(false);
  };

  return (
    <section className="py-20 bg-emerald-950/5 relative overflow-hidden">
      {/* Background Subtle Elements */}
      <div className="absolute top-1/4 left-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold mb-4 border border-emerald-200 shadow-sm">
            <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>AI-Powered Matching Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 mb-4">
            AI Material Matching
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            See how EcoExchange AI intelligently recommends the best industry for industrial waste reuse.
          </p>
        </div>

        {/* Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
          {/* LEFT COLUMN: Waste Listing Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl shadow-slate-200/50 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Waste Listing Details</h3>
                    <p className="text-xs text-slate-500">Input material specifications</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-semibold">
                  Pending Match
                </span>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Material</span>
                  <span className="text-sm font-bold text-slate-900">Steel Scrap</span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Quantity</span>
                  <span className="text-sm font-bold text-slate-900">12 Tons</span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Quality</span>
                  <span className="text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    High
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Location</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-rose-500" />
                    Hyderabad
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Industry</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1">
                    <Building2 className="w-4 h-4 text-indigo-500" />
                    Manufacturing
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className={`w-full py-4 px-6 rounded-2xl font-bold text-white shadow-lg flex items-center justify-center gap-2 transition-all duration-300 focus:outline-none focus:ring-4 ${
                  isAnalyzing
                    ? 'bg-slate-400 shadow-none cursor-not-allowed focus:ring-slate-200'
                    : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25 hover:shadow-emerald-600/40 focus:ring-emerald-300'
                }`}
                aria-label="Analyze with AI"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing Listing with AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>{hasAnalyzed ? 'Re-Analyze with AI' : 'Analyze with AI'}</span>
                    <ArrowRight className="w-5 h-5 ml-1" />
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: AI Analysis & Recommendation Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xl shadow-slate-200/50 flex flex-col justify-center relative min-h-[440px]"
          >
            <AnimatePresence mode="wait">
              {/* STATE 1: Placeholder before action */}
              {!isAnalyzing && !hasAnalyzed && (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-2xl h-full bg-slate-50/50"
                >
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-4 border border-emerald-200">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-800 mb-2">Ready for AI Matching</h4>
                  <p className="text-sm text-slate-500 max-w-sm">
                    Click the <span className="font-semibold text-slate-700">"Analyze with AI"</span> button to calculate real-time match scores, transport estimates, and environmental savings.
                  </p>
                </motion.div>
              )}

              {/* STATE 2: Loading State during analysis */}
              {isAnalyzing && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center text-center p-8 rounded-2xl h-full"
                >
                  <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap className="w-8 h-8 text-emerald-600 animate-pulse" />
                    </div>
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 mb-2">Analyzing Material Parameters...</h4>
                  <div className="space-y-2 text-xs text-slate-500 font-medium max-w-xs">
                    <p className="animate-pulse">Cross-referencing regional buyers...</p>
                    <p className="animate-pulse delay-150">Calculating optimal logistics & CO₂ offsets...</p>
                  </div>
                </motion.div>
              )}

              {/* STATE 3: Recommendation Card after analysis */}
              {!isAnalyzing && hasAnalyzed && (
                <motion.div
                  key="recommendation"
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="flex flex-col justify-between h-full space-y-6"
                >
                  {/* Top Header of Card */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        AI Recommended Match
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full border border-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Recommended
                    </span>
                  </div>

                  {/* Company and Match Score */}
                  <div className="bg-emerald-950 text-white rounded-2xl p-5 shadow-lg relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-emerald-400 font-medium mb-1">Recommended Company</p>
                        <h3 className="text-xl font-bold text-white">ABC Steel Industries</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-emerald-400 font-medium mb-1">AI Match Score</p>
                        <span className="inline-block text-2xl font-black text-emerald-400 bg-emerald-900/60 px-3 py-0.5 rounded-xl border border-emerald-500/30">
                          98%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Grid Metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-center gap-3">
                      <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Distance</p>
                        <p className="text-sm font-bold text-slate-900">8 km</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-center gap-3">
                      <div className="p-2.5 bg-amber-100 text-amber-700 rounded-xl">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Est. Transport Cost</p>
                        <p className="text-sm font-bold text-slate-900">₹5,800</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
                        <Leaf className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Est. CO₂ Saved</p>
                        <p className="text-sm font-bold text-emerald-700">2.8 Tons</p>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-medium">Confidence</p>
                        <p className="text-sm font-bold text-slate-900">High</p>
                      </div>
                    </div>
                  </div>

                  {/* Reset/Action Button */}
                  <div className="pt-2 text-right">
                    <button
                      onClick={handleReset}
                      className="text-xs font-semibold text-slate-500 hover:text-emerald-600 underline transition-colors focus:outline-none"
                    >
                      Reset Demo
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AIRecommendationPreview;
