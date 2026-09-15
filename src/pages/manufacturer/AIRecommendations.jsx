import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, CheckCircle2, Award, Zap, TrendingUp, Leaf, Building, MessageSquare, Loader2, AlertCircle } from 'lucide-react';
import { AISummaryCards } from '@/components/manufacturer/AISummaryCards';
import { RecommendationFilters } from '@/components/manufacturer/RecommendationFilters';
import { RecommendationCard } from '@/components/manufacturer/RecommendationCard';
import { RecommendationDetailsModal } from '@/components/manufacturer/RecommendationDetailsModal';
import { useNavigate } from 'react-router-dom';
import { wasteService } from '@/services/wasteService';
import { aiService } from '@/services/aiService';

export const AIRecommendations = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [materialFilter, setMaterialFilter] = useState('All');
  const [scoreFilter, setScoreFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Highest');
  const [selectedItem, setSelectedItem] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await aiService.getRecommendations();
      const recs = res.data || res || [];
      setRecommendations(Array.isArray(recs) ? recs : []);
    } catch (err) {
      console.error('Failed to load AI recommendations:', err);
      setError('Unable to generate recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const materialTypes = useMemo(() => {
    return Array.from(new Set(recommendations.map((d) => d.material)));
  }, [recommendations]);

  const handleContactBuyer = (item) => {
    navigate('/chat');
  };

  // Filter & Sort Logic
  const filteredRecommendations = useMemo(() => {
    return recommendations
      .filter((item) => {
        const matchesSearch =
          (item.material || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.recommendedIndustry || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.location || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesMaterial = materialFilter === 'All' || item.material === materialFilter;

        let matchesScore = true;
        if (scoreFilter === 'High') matchesScore = item.score >= 90;
        if (scoreFilter === 'Medium') matchesScore = item.score >= 80 && item.score < 90;
        if (scoreFilter === 'Low') matchesScore = item.score < 80;

        return matchesSearch && matchesMaterial && matchesScore;
      })
      .sort((a, b) => {
        if (sortBy === 'Highest') return b.score - a.score;
        if (sortBy === 'Nearest') return parseFloat(a.distance) - parseFloat(b.distance);
        if (sortBy === 'Newest') return b.timestamp - a.timestamp;
        return 0;
      });
  }, [recommendations, searchTerm, materialFilter, scoreFilter, sortBy]);

  return (
    <div className="space-y-8 pb-12">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-3"
          >
            <div className="p-1 rounded-full bg-emerald-500 text-slate-950">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Intelligent Material Matching</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          AI Recommendation Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Discover intelligent material matches powered by AI and Graph Analytics.
        </p>
      </div>

      {/* Summary Cards */}
      <AISummaryCards recommendations={recommendations} />

      {/* AI Processing Timeline Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-emerald-500/20"
      >
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-extrabold tracking-tight">AI Matching Pipeline</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center text-center relative z-10">
          {[
            { step: '01', name: 'Waste Uploaded', icon: Zap },
            { step: '02', name: 'AI Material Analysis', icon: Sparkles },
            { step: '03', name: 'Graph Matching', icon: TrendingUp },
            { step: '04', name: 'Similarity Calculation', icon: Award },
            { step: '05', name: 'Industry Recommendation', icon: CheckCircle2 },
          ].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div key={idx} className="flex flex-col items-center group relative">
                <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-emerald-400 shadow-md group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all duration-300 mb-2">
                  <IconComp className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                  Step {item.step}
                </span>
                <span className="text-xs font-bold text-slate-200 mt-0.5">{item.name}</span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchRecommendations} className="ml-auto underline hover:text-rose-900">Retry</button>
        </div>
      )}

      {/* Main Section: Filters + Recommendations Grid + Right Insights Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Filter Bar + Recommendation Grid */}
        <div className="lg:col-span-8 space-y-6">
          <RecommendationFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            materialFilter={materialFilter}
            setMaterialFilter={setMaterialFilter}
            scoreFilter={scoreFilter}
            setScoreFilter={setScoreFilter}
            sortBy={sortBy}
            setSortBy={setSortBy}
            materialTypes={materialTypes}
          />

          {isLoading ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center justify-center gap-3 min-h-[300px]">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-400">
                Executing AI Recommendation Feature Weighting Engine...
              </p>
            </div>
          ) : filteredRecommendations.length === 0 ? (
            <div className="p-12 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-slate-500 space-y-2">
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">No suitable material matches found yet.</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto font-medium">
                Add or update your material requirements to receive intelligent recommendations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 items-stretch">
              {filteredRecommendations.map((item) => (
                <RecommendationCard
                  key={item.id}
                  item={item}
                  onViewDetails={setSelectedItem}
                  onContactBuyer={handleContactBuyer}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Side: AI Insights Panel */}
        <div className="lg:col-span-4 space-y-5 sticky top-24">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">AI Insights</h3>
            </div>

            <div className="space-y-4">
              {filteredRecommendations.length > 0 ? (
                <>
                  <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                      Highest Match
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {filteredRecommendations[0]?.material} ({filteredRecommendations[0]?.score}% Match)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Matched with {filteredRecommendations[0]?.recommendedIndustry}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
                      Active Listings
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {filteredRecommendations.length} Matched Categories
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Evaluated against real industrial buyer demand
                    </p>
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-center space-y-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                    No Matching Demand Yet
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Upload waste listings or wait for matching buyer purchase requests.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recommendation Details Modal */}
      <RecommendationDetailsModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onContact={handleContactBuyer}
      />
    </div>
  );
};

export default AIRecommendations;
