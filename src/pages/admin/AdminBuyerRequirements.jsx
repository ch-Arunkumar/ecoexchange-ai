import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Search,
  Filter,
  Eye,
  Trash2,
  MapPin,
  Building2,
  Sparkles,
  TrendingUp,
  BarChart3,
  Layers,
  AlertCircle,
  X,
  ShieldAlert,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { buyerRequestService } from '@/services/buyerRequestService';

export const AdminBuyerRequirements = () => {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [viewingReq, setViewingReq] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const mapApiReq = (r) => ({
    id: String(r.id),
    buyerName: r.buyer_name || 'Platform Buyer',
    company: r.buyer_company_name || 'Verified Company',
    materialName: r.title || r.material_title || r.materialName || 'Feedstock Requirement',
    category: r.category || 'General',
    materialType: r.material_type || r.category || 'Standard Feedstock',
    requiredQuantity: r.requested_quantity || r.requiredQuantity || 10,
    unit: r.unit || 'Tons',
    budget: r.offer_price ? (typeof r.offer_price === 'number' ? `₹${r.offer_price.toLocaleString()}` : r.offer_price) : '₹15,000',
    preferredLocation: r.city || r.preferred_location || r.preferredLocation || 'Hyderabad, TS',
    aiMatchScore: r.ai_match_score || null,
    recommendationReason: r.recommendation_reason || [],
    consistencyWarning: r.consistency_warning || null,
    priority: r.priority || 'Medium',
    status: r.status || 'Pending',
    description: r.message || r.description || 'Registered buyer requirement record.',
    createdAt: r.created_at ? new Date(r.created_at).toISOString().split('T')[0] : 'Recent'
  });

  const fetchAllRequirements = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await buyerRequestService.getAllRequests();
      const rawData = res.data || res || [];
      const mapped = Array.isArray(rawData) ? rawData.map(mapApiReq) : [];
      setRequirements(mapped);
    } catch (err) {
      console.error('Failed to fetch buyer requirements:', err);
      setError(typeof err === 'string' ? err : 'Failed to fetch requirements from backend database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRequirements();
  }, []);

  const handleDelete = async (id) => {
    try {
      await buyerRequestService.deleteRequest(id);
      showToast(`Deleted requirement #${id}`);
      setDeleteConfirmId(null);
      await fetchAllRequirements();
    } catch (err) {
      console.error('Failed to delete requirement:', err);
      showToast(`Failed to delete requirement: ${typeof err === 'string' ? err : 'Error'}`);
    }
  };

  // Analytics Metrics
  const analytics = useMemo(() => {
    const total = requirements.length;
    const openCount = requirements.filter((r) => r.status === 'Pending' || r.status === 'Open').length;
    const acceptedCount = requirements.filter((r) => r.status === 'Accepted' || r.status === 'Deal Confirmed').length;
    const completedCount = requirements.filter((r) => r.status === 'Completed').length;

    // Count categories
    const catMap = {};
    requirements.forEach((r) => {
      if (r.category) catMap[r.category] = (catMap[r.category] || 0) + 1;
    });
    let topCat = 'N/A';
    let topCatVal = 0;
    Object.entries(catMap).forEach(([k, v]) => {
      if (v > topCatVal) {
        topCat = k;
        topCatVal = v;
      }
    });

    // Count materials
    const matMap = {};
    requirements.forEach((r) => {
      if (r.materialName) matMap[r.materialName] = (matMap[r.materialName] || 0) + 1;
    });
    let topMat = 'N/A';
    let topMatVal = 0;
    Object.entries(matMap).forEach(([k, v]) => {
      if (v > topMatVal) {
        topMat = k;
        topMatVal = v;
      }
    });

    return { total, openCount, acceptedCount, completedCount, topCat, topMat };
  }, [requirements]);

  const categories = useMemo(() => {
    const uniqueCats = Array.from(new Set(requirements.map((r) => r.category).filter(Boolean)));
    return ['All Categories', ...uniqueCats];
  }, [requirements]);

  const filteredRequirements = useMemo(() => {
    return requirements.filter((req) => {
      const matchesSearch =
        (req.materialName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.buyerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.preferredLocation || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All Categories' || req.category === selectedCategory;

      const matchesStatus =
        selectedStatus === 'All Statuses' ||
        selectedStatus === 'All' ||
        req.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [requirements, searchTerm, selectedCategory, selectedStatus]);

  return (
    <div className="space-y-8 pb-12">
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
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 rounded-full text-xs font-bold mb-2">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Platform Governance & Oversight</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Marketplace Requirements Monitor
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
          Monitor all buyer demand requirements, AI compatibility matching scores, and real-time transaction statuses across the platform.
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Total Requirements
          </span>
          <div className="text-3xl font-black text-slate-900 dark:text-white mt-2">
            {analytics.total}
          </div>
          <span className="text-xs font-semibold text-emerald-500 mt-1 block">
            Real PostgreSQL count
          </span>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Most Requested Material
          </span>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-2 truncate">
            {analytics.topMat}
          </div>
          <span className="text-xs font-semibold text-purple-500 mt-1 block">Highest buyer demand</span>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Most Requested Category
          </span>
          <div className="text-lg font-black text-slate-900 dark:text-white mt-2 truncate">
            {analytics.topCat}
          </div>
          <span className="text-xs font-semibold text-blue-500 mt-1 block">Leading sector volume</span>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Pending / Open
          </span>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {analytics.openCount}
          </div>
          <span className="text-xs font-semibold text-slate-500 mt-1 block">Active matching pool</span>
        </motion.div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search buyer, company, material, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 font-semibold"
        >
          <option value="All Statuses">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Matched">Matched</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchAllRequirements} className="ml-auto underline hover:text-rose-900">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-3 text-slate-500 font-bold text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading PostgreSQL Buyer Requirements...</span>
        </div>
      ) : (
        /* Admin Table */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 font-extrabold uppercase tracking-wider">
                  <th className="px-5 py-4">Req ID</th>
                  <th className="px-5 py-4">Buyer</th>
                  <th className="px-5 py-4">Company</th>
                  <th className="px-5 py-4">Material</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Quantity</th>
                  <th className="px-5 py-4">Budget</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">AI Match</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created Date</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {filteredRequirements.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="py-8 text-center text-slate-400 font-bold">
                      No buyer requirements match the selected criteria.
                    </td>
                  </tr>
                ) : (
                  filteredRequirements.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">#{req.id}</td>
                      <td className="px-5 py-4 font-bold text-slate-900 dark:text-white">{req.buyerName}</td>
                      <td className="px-5 py-4 font-bold text-slate-800 dark:text-slate-200">{req.company}</td>
                      <td className="px-5 py-4 font-bold text-emerald-700 dark:text-emerald-400">{req.materialName}</td>
                      <td className="px-5 py-4">{req.category}</td>
                      <td className="px-5 py-4">{req.requiredQuantity} {req.unit}</td>
                      <td className="px-5 py-4 font-bold text-emerald-600 dark:text-emerald-400">{req.budget}</td>
                      <td className="px-5 py-4">{req.preferredLocation}</td>
                      <td className="px-5 py-4">
                        {req.aiMatchScore ? (
                          <span className="inline-flex items-center gap-1 font-bold text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900">
                            <Sparkles className="w-3 h-3" />
                            {req.aiMatchScore}%
                          </span>
                        ) : (
                          <span className="text-slate-400 font-semibold text-[11px]">Matching Pending</span>
                        )}
                        {req.consistencyWarning && (
                          <span className="block text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-0.5" title={req.consistencyWarning}>
                            Review Required
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {req.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-400">{req.createdAt}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setViewingReq(req)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(req.id)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600"
                            title="Moderation Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      <AnimatePresence>
        {viewingReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingReq(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-xl w-full p-6 z-10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Requirement Details (#{viewingReq.id})
                </h3>
                <button onClick={() => setViewingReq(null)}>
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <p><strong>Material Name:</strong> {viewingReq.materialName}</p>
                <p><strong>Category:</strong> {viewingReq.category}</p>
                <p><strong>Quantity:</strong> {viewingReq.requiredQuantity} {viewingReq.unit}</p>
                <p><strong>Budget:</strong> {viewingReq.budget}</p>
                <p><strong>Location:</strong> {viewingReq.preferredLocation}</p>
                <p><strong>Priority:</strong> {viewingReq.priority}</p>
                <p><strong>Description:</strong> {viewingReq.description || 'N/A'}</p>
              </div>
              <div className="flex justify-end pt-3">
                <button
                  onClick={() => setViewingReq(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRM */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 z-10 space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-600">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Admin Delete Requirement?</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Are you sure you want to remove buyer requirement <strong className="text-slate-900 dark:text-white">#{deleteConfirmId}</strong> from the database?
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminBuyerRequirements;
