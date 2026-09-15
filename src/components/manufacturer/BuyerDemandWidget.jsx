import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MapPin, ArrowRight, Users, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { buyerRequestService } from '@/services/buyerRequestService';

export const BuyerDemandWidget = () => {
  const navigate = useNavigate();
  const [buyerRequests, setBuyerRequests] = useState([]);
  const [topFeedstocks, setTopFeedstocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveRequests();
  }, []);

  const fetchLiveRequests = async () => {
    setLoading(true);
    try {
      const res = await buyerRequestService.getAllRequests();
      const rawData = res.data || res || [];
      const formatted = Array.isArray(rawData) ? rawData.map((item) => ({
        id: item.id,
        buyer: item.buyer_company_name || item.buyer_name || 'Enterprise Buyer',
        material: item.material_title || item.title || 'Industrial Feedstock',
        quantity: `${item.requested_quantity || item.quantity || 10} Tons`,
        location: item.city || 'Hyderabad, TS',
        matchScore: item.ai_match_score ? `${item.ai_match_score}%` : null,
      })) : [];

      setBuyerRequests(formatted.slice(0, 3));

      // Calculate dynamic top required feedstocks from real request titles/materials
      if (Array.isArray(rawData) && rawData.length > 0) {
        const counts = {};
        rawData.forEach((r) => {
          const name = r.material_title || r.title || 'General Waste';
          counts[name] = (counts[name] || 0) + 1;
        });

        const total = rawData.length;
        const processed = Object.keys(counts).map((name) => {
          const percentage = Math.round((counts[name] / total) * 100);
          return { name, percent: `${percentage}% demand`, rawPercent: percentage };
        });

        processed.sort((a, b) => b.rawPercent - a.rawPercent);
        setTopFeedstocks(processed.slice(0, 3));
      } else {
        setTopFeedstocks([]);
      }
    } catch (err) {
      console.warn('Failed to load real buyer requests for dashboard widget');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2.5 py-0.5 rounded-full mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Procurement Feed</span>
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white">Buyer Demand Overview</h3>
        </div>
        <button
          onClick={() => navigate('/manufacturer/buyer-requests')}
          className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>View All Demands</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Requirements list */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Recent Buyer Requirements
          </h4>
          <div className="space-y-2.5">
            {loading ? (
              <div className="p-6 flex items-center justify-center text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                <span className="text-xs font-semibold">Loading live buyer requirements...</span>
              </div>
            ) : buyerRequests.length === 0 ? (
              <div className="p-6 text-center text-xs font-semibold text-slate-400">
                No active buyer requirements found.
              </div>
            ) : (
              buyerRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-xs hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{req.material}</span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                        {req.quantity}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3 text-slate-400" />
                        {req.buyer}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {req.location}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    {req.matchScore ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white font-extrabold text-xs shadow-xs">
                        <Sparkles className="w-3 h-3" />
                        {req.matchScore} Match
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold text-xs">
                        Live Request
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Required Materials breakdown */}
        <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Top Required Feedstocks
          </h4>
          <div className="space-y-3 pt-1">
            {loading ? (
              <div className="text-center py-4 text-xs text-slate-400">Loading demands...</div>
            ) : topFeedstocks.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-400">No feedstock demand data recorded yet.</div>
            ) : (
              topFeedstocks.map((mat, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span>{mat.name}</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{mat.percent}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${mat.rawPercent}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BuyerDemandWidget;
