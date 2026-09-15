import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Cpu,
  Network,
  Activity,
  Database,
  Leaf,
  BarChart2,
  Building2,
  Package,
  Handshake,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Compass,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { adminService } from '@/services/adminService';

export const AIMonitoring = () => {
  const [activeTab, setActiveTab] = useState('ai'); // 'ai' | 'graph' | 'carbon' | 'esg' | 'events'
  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const loadTelemetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getAiTelemetry();
      const payload = res?.data || res;
      setTelemetry(payload);
    } catch (err) {
      console.error('Telemetry fetch error:', err);
      setError('Unable to load AI telemetry. Please try again.');
    } finally {
      setLoading(false);
      setIsRetrying(false);
    }
  }, []);

  useEffect(() => {
    loadTelemetry();
  }, [loadTelemetry]);

  const handleRetry = () => {
    setIsRetrying(true);
    loadTelemetry();
  };

  const summary = telemetry?.summary || {};
  const graphActivity = telemetry?.graphActivity || {};
  const spatialActivity = telemetry?.spatialActivity || {};
  const materials = telemetry?.materials || [];
  const companies = telemetry?.companies || [];
  const deals = telemetry?.deals || [];
  const recentEvents = telemetry?.recentEvents || [];

  // Check if dataset is genuinely empty
  const isDatasetEmpty =
    !loading &&
    !error &&
    (!telemetry ||
      (summary.matchingRequestsProcessed === 0 &&
        summary.totalMaterials === 0 &&
        summary.registeredCompanies === 0 &&
        materials.length === 0 &&
        companies.length === 0 &&
        deals.length === 0));

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Neural Engine & Graph Monitoring Telemetry</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            AI, Graph, Carbon & ESG Monitoring
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Real-time AI matching telemetry, Neo4j knowledge graph topology, carbon mitigation stats, and corporate ESG scorecards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRetry}
            disabled={loading || isRetrying}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading || isRetrying ? 'animate-spin' : ''}`} />
            <span>{isRetrying ? 'Refreshing...' : 'Refresh Telemetry'}</span>
          </button>
        </div>
      </div>

      {/* ERROR STATE: API / Network failure */}
      <AnimatePresence>
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-6 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-100 dark:bg-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-red-900 dark:text-red-300">Unable to load AI telemetry</h4>
                <p className="text-xs text-red-700 dark:text-red-400 font-medium mt-0.5">
                  {error}
                </p>
              </div>
            </div>
            <button
              onClick={handleRetry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LOADING SKELETON STATE */}
      {loading && (
        <div className="space-y-6 animate-pulse">
          {/* Top Metric Skeletons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 bg-slate-100 dark:bg-slate-800/60 rounded-3xl border border-slate-200/60 dark:border-slate-800"
              />
            ))}
          </div>

          {/* Sub-tabs Skeleton */}
          <div className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-800" />

          {/* Main Content Skeleton */}
          <div className="h-80 bg-slate-100 dark:bg-slate-800/60 rounded-3xl border border-slate-200/60 dark:border-slate-800" />
        </div>
      )}

      {/* EMPTY DATA STATE */}
      {isDatasetEmpty && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4"
        >
          <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
            <Database className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              No AI telemetry data available yet.
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Platform AI activity will populate automatically once materials are listed and buyer requirements are evaluated.
            </p>
          </div>
          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-md cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Check Telemetry</span>
          </button>
        </motion.div>
      )}

      {/* POPULATED TELEMETRY DASHBOARD */}
      {!loading && !error && !isDatasetEmpty && (
        <div className="space-y-6">
          {/* Top Real AI Telemetry KPI Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-black uppercase tracking-wider">Matching Requests</span>
                <Cpu className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {summary.matchingRequestsProcessed ?? 0}
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                {summary.successfulMatches ?? 0} Successful Matches
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-black uppercase tracking-wider">Avg AI Compatibility</span>
                <Sparkles className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {summary.averageCompatibilityScore ? `${summary.averageCompatibilityScore}%` : '0%'}
              </div>
              <p className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">
                Multi-factor weighted engine
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-black uppercase tracking-wider">Neo4j Graph Nodes</span>
                <Network className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {graphActivity.totalNodes ?? 0}
              </div>
              <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                {graphActivity.totalRelationships ?? 0} active relationships
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-black uppercase tracking-wider">Carbon Mitigated</span>
                <Leaf className="w-4 h-4 text-teal-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {summary.totalCarbonAvoided ?? 0} T
              </div>
              <p className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
                CO₂e platform abatement
              </p>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto gap-1">
            {[
              { id: 'ai', label: 'AI Engine Pipelines', icon: Cpu },
              { id: 'graph', label: 'Graph Topology', icon: Network },
              { id: 'carbon', label: 'Carbon Abatement', icon: Leaf },
              { id: 'esg', label: 'Corporate ESG', icon: BarChart2 },
              { id: 'events', label: 'Live AI Event Stream', icon: Activity },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: AI ENGINE PIPELINES */}
          {activeTab === 'ai' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Active Materials</span>
                  <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.activeMaterials ?? materials.length} Listings</div>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">Verified database inventory</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Registered Companies</span>
                  <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.registeredCompanies ?? companies.length} Companies</div>
                  <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold mt-0.5">Authenticated enterprise network</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Active Deals</span>
                  <div className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.activeDeals ?? deals.length} Deals</div>
                  <p className="text-xs text-teal-600 dark:text-teal-400 font-semibold mt-0.5">Circular escrow pipeline</p>
                </div>
              </div>

              {/* Active Pipeline List */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-600" />
                    <span>Active Material Processing Pipeline</span>
                  </h3>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {materials.length} total items
                  </span>
                </div>

                {materials.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    No active material items in the prediction queue.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {materials.slice(0, 8).map((mat) => (
                      <div key={mat.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold">
                        <div className="flex items-center gap-3">
                          <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono rounded-md shrink-0">
                            MAT-{mat.id}
                          </span>
                          <div>
                            <span className="text-slate-900 dark:text-white font-bold">{mat.title || mat.name}</span>
                            <span className="text-slate-400 font-normal ml-2">({mat.category || 'General'})</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-[11px]">
                          <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-full font-bold">
                            {mat.status || 'Active'}
                          </span>
                          <span className="text-slate-400">{mat.quantity} {mat.unit || 'Tons'}</span>
                          <span className="text-slate-500 dark:text-slate-400 font-medium">{mat.city || 'India'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 2: GRAPH MONITORING */}
          {activeTab === 'graph' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Network className="w-5 h-5 text-purple-600" />
                    <span>Neo4j Knowledge Graph Topology Cluster</span>
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-purple-600 bg-purple-50 dark:bg-purple-950 px-3 py-1 rounded-full border border-purple-200 dark:border-purple-800">
                      {graphActivity.totalNodes ?? 0} Graph Nodes Connected
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                    <span className="text-[10px] font-black uppercase text-slate-400">Total Nodes</span>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{graphActivity.totalNodes ?? 0}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                    <span className="text-[10px] font-black uppercase text-slate-400">Relationships</span>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{graphActivity.totalRelationships ?? 0}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                    <span className="text-[10px] font-black uppercase text-slate-400">Connected Companies</span>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{graphActivity.connectedCompanies ?? companies.length}</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-800">
                    <span className="text-[10px] font-black uppercase text-slate-400">Material Categories</span>
                    <p className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{graphActivity.materialCategories ?? 0}</p>
                  </div>
                </div>

                {companies.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    No active graph entities registered in the network.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {companies.slice(0, 6).map((comp) => (
                      <div key={comp.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono text-slate-400">NODE-COMP-{comp.id}</span>
                          <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-full font-bold text-[10px]">
                            {comp.verification_status || 'Active'}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">{comp.company_name || comp.name}</h4>
                        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
                          <span>Industry: {comp.industry || 'Manufacturing'}</span>
                          <span className="text-purple-600 dark:text-purple-400 font-bold">{comp.city || 'India'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 3: CARBON MONITORING */}
          {activeTab === 'carbon' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Carbon Avoided</span>
                  <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{(summary.totalCarbonAvoided ?? 0).toFixed(1)} Tons CO₂e</div>
                  <p className="text-xs text-slate-500 font-medium">Calculated from verified listing tonnage</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Landfill Waste Diverted</span>
                  <div className="text-3xl font-black text-slate-900 dark:text-white">{(summary.totalVolumeDiverted ?? 0).toFixed(1)} Tons</div>
                  <p className="text-xs text-emerald-600 font-medium">Zero-landfill compliance inventory</p>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Escrow Value Closed</span>
                  <div className="text-3xl font-black text-teal-600 dark:text-teal-400">₹{(summary.totalEscrowVolume ?? 0).toLocaleString()}</div>
                  <p className="text-xs text-slate-500 font-medium">Circular trade volume from deals</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: ESG MONITORING */}
          {activeTab === 'esg' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Enterprise ESG Scorecards</h3>

                {companies.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    No enterprise accounts available for ESG scorecards.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {companies.slice(0, 6).map((comp) => (
                      <div key={comp.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4 text-xs font-semibold">
                        <div>
                          <h5 className="font-extrabold text-slate-900 dark:text-white">{comp.company_name || comp.name}</h5>
                          <span className="text-slate-400 font-medium">{comp.industry || 'General Industry'}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{comp.city || 'India'}</span>
                          <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black rounded-xl">
                            {comp.verification_status || 'Verified'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* TAB 5: LIVE AI EVENT STREAM */}
          {activeTab === 'events' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-600" />
                    <span>Real-Time AI & System Telemetry Events</span>
                  </h3>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                    Live Telemetry Stream
                  </span>
                </div>

                {recentEvents.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    No recent AI matching events recorded.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-[10px] font-bold rounded">
                              {evt.type}
                            </span>
                            <h5 className="font-bold text-slate-900 dark:text-white">{evt.title}</h5>
                          </div>
                          <p className="text-slate-500 dark:text-slate-400">{evt.description}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3" />
                            {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold rounded-lg">
                            {evt.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIMonitoring;
