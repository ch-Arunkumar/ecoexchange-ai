import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, CheckCircle2, Users, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { RequestStats } from '@/components/manufacturer/RequestStats';
import { RequestTable } from '@/components/manufacturer/RequestTable';
import { RequestCard } from '@/components/manufacturer/RequestCard';
import { RequestDetailsModal } from '@/components/manufacturer/RequestDetailsModal';
import { buyerRequestService } from '@/services/buyerRequestService';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '@/context/SocketContext';
import { useAuth } from '@/context/AuthContext';

export const BuyerRequests = () => {
  const { user } = useAuth();
  const { socket } = useSocket() || {};
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');
  const [selectedItem, setSelectedItem] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    fetchIncomingRequests();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdated = (data) => {
      if (data?.requestId && data?.status) {
        setRequests((prev) =>
          prev.map((req) => (req.id === data.requestId ? { ...req, status: data.status } : req))
        );
      }
    };

    socket.on('request:status-updated', handleStatusUpdated);

    return () => {
      socket.off('request:status-updated', handleStatusUpdated);
    };
  }, [socket]);

  const fetchIncomingRequests = async () => {
    try {
      setLoading(true);
      const res = await buyerRequestService.getIncomingRequests();
      const mapped = (res.data || res || []).map((req) => ({
        id: req.id,
        deal_id: req.deal_id || null,
        deal_number: req.deal_number || null,
        buyerName: req.buyer_name || 'Platform Buyer',
        company: req.buyer_company_name || 'Verified Company',
        requestedMaterial: req.material_title || req.title || 'Feedstock Requirement',
        quantity: `${req.requested_quantity} ${req.unit || 'Tons'}`,
        rawQuantity: parseFloat(req.requested_quantity || 1),
        offerPrice: `₹${parseFloat(req.offer_price || 0).toLocaleString()}`,
        rawPrice: parseFloat(req.offer_price || 0),
        aiMatchScore: req.ai_match_score ? `${req.ai_match_score}%` : null,
        rawAiScore: req.ai_match_score || null,
        status: req.status || 'Pending',
        date: new Date(req.created_at || Date.now()).toLocaleDateString(),
        location: req.city || 'Hyderabad',
        pickupDate: req.preferred_pickup_date || 'Awaiting Schedule',
        transport: 'Buyer Arranged Freight',
        reason: req.response_message || req.message || 'Requirement registered on marketplace.',
        recommendationReason: req.recommendation_reason || [],
        consistencyWarning: req.consistency_warning || null,
        timestamp: new Date(req.created_at || Date.now()).getTime(),
      }));
      setRequests(mapped);
    } catch (err) {
      console.warn('Failed to load incoming requests');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAccept = async (item) => {
    try {
      await buyerRequestService.updateStatus(item.id, { status: 'Accepted' });
      setRequests((prev) =>
        prev.map((req) => (req.id === item.id ? { ...req, status: 'Accepted' } : req))
      );
      showToast(`Accepted request from ${item.company}`);
    } catch (err) {
      showToast(typeof err === 'string' ? err : err.message || `Failed to update status`);
    }
  };

  const handleReject = async (item) => {
    try {
      await buyerRequestService.updateStatus(item.id, { status: 'Rejected' });
      setRequests((prev) =>
        prev.map((req) => (req.id === item.id ? { ...req, status: 'Rejected' } : req))
      );
      showToast(`Rejected request from ${item.company}`);
    } catch (err) {
      showToast(typeof err === 'string' ? err : err.message || `Failed to update status`);
    }
  };

  const handleStatusChange = async (id, targetStatus, extraData = {}) => {
    try {
      await buyerRequestService.updateStatus(id, { status: targetStatus, ...extraData });
      setRequests((prev) =>
        prev.map((req) => (req.id === id ? { ...req, status: targetStatus, ...extraData } : req))
      );
      showToast(`Updated status to ${targetStatus}`);
    } catch (err) {
      showToast(typeof err === 'string' ? err : err.message || `Failed to transition status`);
    }
  };

  const handleMessage = (item) => {
    navigate('/chat');
  };

  const filteredRequests = useMemo(() => {
    return requests
      .filter((item) => {
        const matchesSearch =
          item.buyerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.requestedMaterial.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.location.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'All' || item.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'Newest') return b.timestamp - a.timestamp;
        if (sortBy === 'Oldest') return a.timestamp - b.timestamp;
        if (sortBy === 'Highest Quantity') return b.rawPrice - a.rawPrice;
        return 0;
      });
  }, [requests, searchTerm, statusFilter, sortBy]);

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
          <Users className="w-3.5 h-3.5" />
          <span>Waste Exchange Network</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Buyer Requests
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review, manage and respond to incoming requests from industries interested in your waste listings.
        </p>
      </div>

      {/* Summary Cards */}
      <RequestStats requests={requests} />

      {loading ? (
        <div className="py-16 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      ) : (
        /* Main Grid Section */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="relative sm:col-span-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search buyer, company, material..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Deal Confirmed">Deal Confirmed</option>
                    <option value="Pickup Scheduled">Pickup Scheduled</option>
                    <option value="Picked Up">Picked Up</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value="Newest">Newest First</option>
                    <option value="Oldest">Oldest First</option>
                    <option value="Highest Quantity">Highest Offer Price</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block">
              <RequestTable
                requests={filteredRequests}
                onViewDetails={setSelectedItem}
                onAccept={handleAccept}
                onReject={handleReject}
                onStatusChange={handleStatusChange}
                onMessage={handleMessage}
              />
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {filteredRequests.map((item) => (
                <RequestCard
                  key={item.id}
                  item={item}
                  onViewDetails={setSelectedItem}
                  onAccept={handleAccept}
                  onReject={handleReject}
                  onStatusChange={handleStatusChange}
                  onMessage={handleMessage}
                />
              ))}
            </div>
          </div>

          {/* Right Insights */}
          <div className="lg:col-span-4 space-y-5 sticky top-24">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">Quick Insights</h3>
              </div>

              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                    Highest Offer Received
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {requests.length > 0
                      ? `₹${Math.max(...requests.map((r) => r.rawPrice || 0)).toLocaleString()}`
                      : '₹0'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">From live buyer requests</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-400 block">
                    Active Offers Received
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">{requests.length} Requests Total</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time marketplace connection</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      <RequestDetailsModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAccept={handleAccept}
        onReject={handleReject}
        onStatusChange={handleStatusChange}
        onMessage={handleMessage}
      />
    </div>
  );
};

export default BuyerRequests;
