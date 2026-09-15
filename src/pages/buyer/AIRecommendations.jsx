import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Search,
  MapPin,
  Building2,
  Package,
  TrendingUp,
  Leaf,
  Eye,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Filter,
  ArrowRight,
  RefreshCw,
  SlidersHorizontal,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aiService } from '@/services/aiService';
import { RequestMaterialModal } from '@/components/buyer/RequestMaterialModal';
import { RecommendationDetailsModal } from '@/components/manufacturer/RecommendationDetailsModal';

export const BuyerAIRecommendations = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [scoreFilter, setScoreFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Highest');
  const [selectedMaterialForRequest, setSelectedMaterialForRequest] = useState(null);
  const [selectedItemForDetails, setSelectedItemForDetails] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await aiService.getRecommendations();
      const recs = res.data || res || [];
      setRecommendations(Array.isArray(recs) ? recs : []);
    } catch (err) {
      console.error('Failed to load buyer AI recommendations:', err);
      setError('Unable to load recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const categories = useMemo(() => {
    return Array.from(new Set(recommendations.map((d) => d.category || 'General')));
  }, [recommendations]);

  const handleRequestSuccess = (material) => {
    setToastMessage(`Purchase request submitted successfully for ${material.name || material.title || material.material}!`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filter & Sort Logic
  const filteredRecommendations = useMemo(() => {
    return recommendations
      .filter((item) => {
        const matchesSearch =
          (item.material || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.uploadedBy || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.location || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
          (item.category || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;

        let matchesScore = true;
        if (scoreFilter === 'High') matchesScore = item.score >= 90;
        if (scoreFilter === 'Medium') matchesScore = item.score >= 75 && item.score < 90;
        if (scoreFilter === 'Low') matchesScore = item.score < 75;

        return matchesSearch && matchesCategory && matchesScore;
      })
      .sort((a, b) => {
        if (sortBy === 'Highest') return b.score - a.score;
        if (sortBy === 'Nearest') {
          const distA = a.distanceKm !== null && a.distanceKm !== undefined ? a.distanceKm : 999999;
          const distB = b.distanceKm !== null && b.distanceKm !== undefined ? b.distanceKm : 999999;
          return distA - distB;
        }
        if (sortBy === 'Quantity') return (b.numericQuantity || 0) - (a.numericQuantity || 0);
        return 0;
      });
  }, [recommendations, searchTerm, categoryFilter, scoreFilter, sortBy]);

  // Dynamic statistics calculated from real recommendations
  const stats = useMemo(() => {
    const totalMatches = recommendations.length;
    const topScore = recommendations.length > 0 ? Math.max(...recommendations.map((r) => r.score || 0)) : 0;
    const availableLocs = recommendations.filter((r) => r.distanceKm !== null && r.distanceKm !== undefined);
    const avgDistance = availableLocs.length > 0
      ? Math.round(availableLocs.reduce((acc, r) => acc + r.distanceKm, 0) / availableLocs.length)
      : null;

    return {
      totalMatches,
      topScore,
      avgDistance: avgDistance !== null ? `${avgDistance} km` : 'N/A',
    };
  }, [recommendations]);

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

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Assisted Material Matching & Spatial Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            AI Material Recommendations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Intelligent material recommendations matching your active procurement requirements using Neo4j graph relationships and spatial distance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/buyer/requirements')}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>My Requirements</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={fetchRecommendations}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Matches</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Matched Listings</span>
            <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {stats.totalMatches}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Ranked by multi-factor scoring</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Highest Match Score</span>
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.topScore}%
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Material, quantity & graph verified</span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Average Proximity</span>
            <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-2">
            {stats.avgDistance}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Spatial distance between facilities</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search material, manufacturer, city..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="All">All Material Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Match Score Filter */}
          <div>
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="All">All Match Scores</option>
              <option value="High">High Match (≥ 90%)</option>
              <option value="Medium">Good Match (75% - 89%)</option>
              <option value="Low">Low Match (&lt; 75%)</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="Highest">Sort by: Highest Match Score</option>
              <option value="Nearest">Sort by: Nearest Distance</option>
              <option value="Quantity">Sort by: Available Quantity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchRecommendations}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="p-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center justify-center gap-3 min-h-[350px]">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            Calculating material compatibility, graph relationships, and spatial proximity...
          </p>
          <span className="text-xs text-slate-400">Evaluating against your active requirements</span>
        </div>
      ) : filteredRecommendations.length === 0 ? (
        /* Empty State */
        <div className="p-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              No suitable material matches found.
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Add or update your material requirements to receive intelligent recommendations.
            </p>
          </div>
          <button
            onClick={() => navigate('/buyer/requirements')}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Create Material Requirement</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Recommendations Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecommendations.map((item) => {
            const isLocal = item.distanceKm !== null && item.distanceKm !== undefined && item.distanceKm <= 50;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between space-y-5 h-full"
              >
                {/* Top Section */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                        {item.category || 'Industrial Material'}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                        {item.material}
                      </h3>
                    </div>

                    {/* Match Score Badge */}
                    <div className="flex flex-col items-end shrink-0">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-black shadow-xs">
                        <Sparkles className="w-3.5 h-3.5" />
                        {item.score}% Match
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1 uppercase">
                        {item.matchLevel || 'Good Match'}
                      </span>
                    </div>
                  </div>

                  {/* Quantity & Manufacturer Info */}
                  <div className="bg-slate-50/80 dark:bg-slate-800/40 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold">
                        <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                        <span className="truncate">{item.uploadedBy}</span>
                      </div>
                      <span className="text-slate-700 dark:text-slate-300 font-bold text-xs">
                        {item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-medium">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{item.location}</span>
                      </div>
                      <span className={`font-semibold ${isLocal ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}`}>
                        {item.distance}
                      </span>
                    </div>

                    {item.matchedRequirement && (
                      <div className="pt-1.5 border-t border-slate-200/50 dark:border-slate-700/50 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                        <span>Matched with:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                          {item.matchedRequirement}
                        </span>
                      </div>
                    )}

                    {/* AI-Assisted Verification Badge */}
                    {item.verificationStatus === 'LIKELY_MATCH' && (
                      <div className="pt-1.5 border-t border-emerald-100 dark:border-emerald-900/50 flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>AI-Assisted Verification: Likely Match</span>
                      </div>
                    )}
                    {item.verificationStatus === 'REVIEW_REQUIRED' && (
                      <div className="pt-1.5 border-t border-amber-100 dark:border-amber-900/50 flex items-center gap-1.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>Verification Review Required</span>
                      </div>
                    )}
                  </div>

                  {/* Explainable Match Reasons */}
                  <div className="space-y-1.5 text-[11px] bg-slate-50/60 dark:bg-slate-800/30 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">
                      Why it matched:
                    </span>
                    {Array.isArray(item.reasons) && item.reasons.length > 0 ? (
                      item.reasons.slice(0, 4).map((reason, rIdx) => (
                        <div key={rIdx} className="flex items-start gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 font-medium">
                          <span className={reason.startsWith('✗') ? 'text-rose-500 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                            {reason.startsWith('✗') ? '✗' : '✓'}
                          </span>
                          <span className="leading-tight">{reason.replace(/^[✓✗]\s*/, '')}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-500">Material compatibility verified</span>
                    )}
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => setSelectedItemForDetails(item)}
                    className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Material</span>
                  </button>

                  <button
                    onClick={() => setSelectedMaterialForRequest({
                      id: item.id,
                      title: item.material,
                      name: item.material,
                      quantity: item.numericQuantity || item.quantity || 1,
                      quantityNum: item.numericQuantity || item.quantity || 1,
                      unit: item.unit || 'Tons',
                      price: item.numericPrice || item.price || 0,
                      priceNum: item.numericPrice || item.price || 0,
                      company_id: item.companyId || null,
                    })}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 focus:outline-none cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Request</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Material Purchase Request Modal */}
      {selectedMaterialForRequest && (
        <RequestMaterialModal
          material={selectedMaterialForRequest}
          onClose={() => setSelectedMaterialForRequest(null)}
          onSuccess={handleRequestSuccess}
        />
      )}

      {/* Recommendation Details Modal */}
      {selectedItemForDetails && (
        <RecommendationDetailsModal
          item={selectedItemForDetails}
          onClose={() => setSelectedItemForDetails(null)}
          onContact={() => navigate('/chat')}
        />
      )}
    </div>
  );
};

export default BuyerAIRecommendations;
