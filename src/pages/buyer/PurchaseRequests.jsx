import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  Building2,
  MapPin,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Truck,
  Check,
  Calendar,
  Leaf,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  X,
  Package,
} from 'lucide-react';
import { buyerRequestService } from '@/services/buyerRequestService';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '@/context/SocketContext';

const statusStyles = {
  Pending: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  Accepted: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  'Deal Confirmed': 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  'Pickup Scheduled': 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800',
  'Picked Up': 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border-teal-200 dark:border-teal-800',
  Completed: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Rejected: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  Cancelled: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700',
};

export const PurchaseRequests = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);
  const [realtimeToast, setRealtimeToast] = useState(null);

  // Pickup Scheduling Modal State
  const [schedulingReq, setSchedulingReq] = useState(null);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('10:00 AM');
  const [pickupLocation, setPickupLocation] = useState('');
  const [vehicleDetails, setVehicleDetails] = useState('');

  const normalizeStatus = (st) => {
    if (!st) return 'Pending';
    const s = String(st).trim().toUpperCase();
    if (s === 'PENDING') return 'Pending';
    if (s === 'ACCEPTED') return 'Accepted';
    if (s === 'REJECTED') return 'Rejected';
    if (s === 'DEAL_CONFIRMED' || s === 'DEAL CONFIRMED') return 'Deal Confirmed';
    if (s === 'PICKUP_SCHEDULED' || s === 'PICKUP SCHEDULED') return 'Pickup Scheduled';
    if (s === 'PICKED_UP' || s === 'PICKED UP') return 'Picked Up';
    if (s === 'COMPLETED') return 'Completed';
    return st;
  };

  const showRealtimeNotification = (title, message, isSuccess = true) => {
    setRealtimeToast({ title, message, isSuccess });
    setTimeout(() => {
      setRealtimeToast(null);
    }, 5000);
  };

  const { socket } = useSocket() || {};

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdated = (data) => {
      if (data?.requestId) {
        const newStatus = normalizeStatus(data.rawStatus || data.status);
        setRequests((prev) =>
          prev.map((r) =>
            String(r.id) === String(data.requestId)
              ? { ...r, status: newStatus, updated_at: data.updatedAt || new Date().toISOString() }
              : r
          )
        );

        if (newStatus === 'Accepted') {
          showRealtimeNotification(
            'Request Accepted! 🎉',
            `Your request for ${data.materialName || 'material'} has been accepted by ${data.manufacturerName || 'the manufacturer'}.`,
            true
          );
        } else if (newStatus === 'Rejected') {
          showRealtimeNotification(
            'Request Status Update',
            `Your request for ${data.materialName || 'material'} was updated to Rejected.`,
            false
          );
        }
      }
    };

    const handleNotificationCreated = (notif) => {
      if (notif?.title && notif?.message) {
        showRealtimeNotification(
          notif.title,
          notif.message,
          !notif.title.toLowerCase().includes('reject')
        );
      }
    };

    socket.on('request:status-updated', handleStatusUpdated);
    socket.on('notification_created', handleNotificationCreated);

    return () => {
      socket.off('request:status-updated', handleStatusUpdated);
      socket.off('notification_created', handleNotificationCreated);
    };
  }, [socket]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await buyerRequestService.getMyRequests();
      setRequests(res.data || res || []);
    } catch (err) {
      setError('Failed to fetch purchase requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusTransition = async (id, targetStatus, extraPayload = {}) => {
    try {
      setUpdatingId(id);
      await buyerRequestService.updateStatus(id, {
        status: targetStatus,
        ...extraPayload,
      });

      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: targetStatus, ...extraPayload } : r))
      );
    } catch (err) {
      alert(typeof err === 'string' ? err : err.message || 'Status transition failed');
    } finally {
      setUpdatingId(null);
      setSchedulingReq(null);
    }
  };

  const handleOpenScheduleModal = (req) => {
    setSchedulingReq(req);
    setPickupDate(req.preferred_pickup_date || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]);
    setPickupTime('10:00 AM');
    setPickupLocation(req.city || 'Supplier Facility Warehouse');
    setVehicleDetails('Buyer Freight Truck (TS-09-EA-2026)');
  };

  const handleSubmitSchedule = (e) => {
    e.preventDefault();
    if (!schedulingReq) return;
    handleStatusTransition(schedulingReq.id, 'Pickup Scheduled', {
      pickupDate,
      pickupTime,
      pickupLocation,
      vehicleDetails,
    });
  };

  const getStepNumber = (status) => {
    switch (status) {
      case 'Pending':
        return 1;
      case 'Accepted':
        return 2;
      case 'Deal Confirmed':
        return 3;
      case 'Pickup Scheduled':
        return 4;
      case 'Picked Up':
        return 5;
      case 'Completed':
        return 6;
      default:
        return 1;
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (filterStatus === 'All') return true;
    return r.status === filterStatus;
  });

  return (
    <div className="space-y-8">
      {/* Real-time Notification Banner Toast */}
      <AnimatePresence>
        {realtimeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`p-4 rounded-2xl border shadow-xl flex items-center justify-between gap-3 ${
              realtimeToast.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
                : 'bg-rose-50 dark:bg-rose-950/80 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl text-white ${
                  realtimeToast.isSuccess ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider">{realtimeToast.title}</h4>
                <p className="text-xs font-medium mt-0.5 opacity-90">{realtimeToast.message}</p>
              </div>
            </div>
            <button
              onClick={() => setRealtimeToast(null)}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
            <Clock className="w-3.5 h-3.5" />
            <span>Procurement Bids & Real-Time Fulfillment</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Purchase Requests & Status
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track real-time approval status, counter offers, pickup schedules, and sustainability metrics.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Pending', 'Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterStatus === st
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm">
          <Clock className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Purchase Requests Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
            Explore the marketplace to send direct material requests and offers to enterprise manufacturers.
          </p>
        </div>
      ) : (
        /* Requests List */
        <div className="space-y-6">
          {filteredRequests.map((req, idx) => {
            const step = getStepNumber(req.status);
            const isUpdating = updatingId === req.id;
            const qtyNum = parseFloat(req.requested_quantity || 1);
            const carbonSaved = (qtyNum * 1.8).toFixed(1);

            return (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6"
              >
                {/* Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs">
                      <img
                        src={req.material_image || req.image_url || req.image || (req.material && req.material.image) || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=200'}
                        alt={req.material_title || req.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Request #{req.id} • Issued {new Date(req.created_at || Date.now()).toLocaleDateString()}
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                        {req.material_title || req.title || 'Material Listing'} ({req.requested_quantity} {req.unit || 'Units'})
                      </h3>
                    </div>
                  </div>


                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                      ₹{parseFloat(req.offer_price).toLocaleString()}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        statusStyles[req.status] || 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {req.status}
                    </span>
                    <button
                      onClick={() => navigate('/chat')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat</span>
                    </button>
                  </div>
                </div>

                {/* Middle Info */}
                <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-slate-300 font-semibold bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 text-slate-900 dark:text-white">
                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{req.manufacturer_company_name || 'Enterprise Supplier'}</span>
                  </div>
                  {req.preferred_pickup_date && (
                    <div className="text-slate-500 dark:text-slate-400">
                      Pickup Slot: <strong className="text-slate-900 dark:text-white">{req.preferred_pickup_date}</strong>
                    </div>
                  )}
                  <div className="text-slate-500 dark:text-slate-400">
                    Transport: <strong className="text-emerald-600 dark:text-emerald-400 font-bold">Buyer Arranged</strong>
                  </div>
                  {req.response_message && (
                    <div className="text-slate-700 dark:text-slate-300 font-medium">
                      Details: {req.response_message}
                    </div>
                  )}
                </div>

                {/* Timeline Progress Tracker (6 Milestones) */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <span>Workflow Progress</span>
                    <span>Step {step} of 6</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-[11px] font-bold">
                    <div className={`p-2 rounded-xl border ${step >= 1 ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                      1. Request Sent
                    </div>
                    <div className={`p-2 rounded-xl border ${step >= 2 ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                      2. Accepted
                    </div>
                    <div className={`p-2 rounded-xl border ${step >= 3 ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                      3. Deal Confirmed
                    </div>
                    <div className={`p-2 rounded-xl border ${step >= 4 ? 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800' : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                      4. Pickup Scheduled
                    </div>
                    <div className={`p-2 rounded-xl border ${step >= 5 ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800' : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                      5. Picked Up
                    </div>
                    <div className={`p-2 rounded-xl border ${step >= 6 ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' : 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 border-slate-100 dark:border-slate-800'}`}>
                      6. Completed
                    </div>
                  </div>
                </div>

                {/* Sustainability Result Badge when Completed */}
                {req.status === 'Completed' && (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
                        <Leaf className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-200 uppercase tracking-wider">
                          Sustainability Accomplishment
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                          <strong>{req.requested_quantity} {req.unit || 'Tons'}</strong> diverted from landfill • Offset approx <strong>{carbonSaved} Tons CO2e</strong>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-xs font-black">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>100% Circular Exchange</span>
                    </div>
                  </div>
                )}

                {/* Interactive Workflow Action Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {req.status === 'Pending' && 'Awaiting review and acceptance from manufacturer.'}
                    {['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(req.status) && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold text-[11px] border border-emerald-200 dark:border-emerald-800">
                        Converted to Order #{req.deal_number ? String(req.deal_number).replace(/^DEAL-/, 'ECO-') : (req.deal_id ? `ECO-2026-${String(req.deal_id).padStart(4, '0')}` : 'ACTIVE')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Primary Action: Open Authoritative Order */}
                    {['Accepted', 'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed'].includes(req.status) && (
                      <button
                        onClick={() => navigate(req.deal_id ? `/orders?orderId=${req.deal_id}` : '/orders')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Package className="w-4 h-4" />
                        <span>View Order</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pickup Scheduling Modal */}
      <AnimatePresence>
        {schedulingReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSchedulingReq(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 z-10 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-600" />
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Schedule Material Pickup</h3>
                </div>
                <button
                  onClick={() => setSchedulingReq(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitSchedule} className="space-y-4 text-xs font-medium">
                <div className="p-3 bg-cyan-50 dark:bg-cyan-950/40 rounded-xl border border-cyan-200 dark:border-cyan-800 text-cyan-800 dark:text-cyan-300">
                  <strong>Transportation: Buyer Arranged</strong> (Buyer provides their own transport/freight vehicle).
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Pickup Date</label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Pickup Time Window</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 10:00 AM - 1:00 PM"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Vehicle / Driver Note</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Truck AP09-BX-1234"
                      value={vehicleDetails}
                      onChange={(e) => setVehicleDetails(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1">Pickup Location Address</label>
                  <input
                    type="text"
                    required
                    placeholder="Facility warehouse address"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs font-semibold"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSchedulingReq(null)}
                    className="px-4 py-2 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updatingId === schedulingReq.id}
                    className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs rounded-xl shadow-md shadow-cyan-600/20 flex items-center gap-1.5"
                  >
                    {updatingId === schedulingReq.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    <span>Confirm Pickup Slot</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PurchaseRequests;
