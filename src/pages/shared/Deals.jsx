import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Package,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Truck,
  Calendar,
  MapPin,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Copy,
  Check,
  Download,
  Search,
  Building2,
  Phone,
  User,
  FileText,
  Loader2,
  ChevronRight,
  ExternalLink,
  Info,
} from 'lucide-react';
import { dealService } from '@/services/dealService';
import { paymentService } from '@/services/paymentService';
import { pdfGeneratorService } from '@/services/pdfGeneratorService';
import { DealPaymentCard } from '@/components/deals/DealPaymentCard';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';

export const Deals = () => {
  const routeParams = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket() || {};

  const userRole = (user?.role?.name || user?.role || 'Buyer').toString().toLowerCase().trim();
  const isBuyer = userRole === 'buyer';
  const isAdmin = userRole === 'admin' || userRole === 'administrator';
  const isMfg = !isBuyer && !isAdmin;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderFetchLoading, setOrderFetchLoading] = useState(false);
  const [orderFetchError, setOrderFetchError] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(
    routeParams.orderId || routeParams.dealId || searchParams.get('orderId') || searchParams.get('dealId') || null
  );
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Filter state for Order List
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Schedule Pickup Form state
  const [scheduleForm, setScheduleForm] = useState({
    vehicleNumber: '',
    vehicleType: '10-Wheeler Truck',
    driverName: '',
    driverPhone: '',
    pickupDate: '',
    pickupTime: '10:00',
  });

  // Handover OTP Input (Manufacturer side)
  const [handoverOtpInput, setHandoverOtpInput] = useState('');

  // Online Payment info modal
  const [showOnlinePaymentNotice, setShowOnlinePaymentNotice] = useState(false);

  const showToast = (msg, isSuccess = true) => {
    setToastMessage({ text: msg, isSuccess });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Synchronize route & searchParams with selectedOrderId using stable primitive
  const routeTargetId = routeParams.orderId || routeParams.dealId || searchParams.get('orderId') || searchParams.get('dealId');
  useEffect(() => {
    if (routeTargetId && String(routeTargetId) !== String(selectedOrderId)) {
      setSelectedOrderId(routeTargetId);
      setOrderFetchError(null);
    }
  }, [routeTargetId, selectedOrderId]);

  // Initial Fetch & Real-Time Socket
  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleStatusChanged = (payload) => {
      fetchOrders();
      if (selectedOrderId && (!payload?.dealId || String(payload.dealId) === String(selectedOrderId))) {
        fetchSingleOrder(selectedOrderId);
      }
    };

    const handleCreated = () => {
      fetchOrders();
    };

    socket.on('deal:status_changed', handleStatusChanged);
    socket.on('deal:created', handleCreated);

    return () => {
      socket.off('deal:status_changed', handleStatusChanged);
      socket.off('deal:created', handleCreated);
    };
  }, [socket, selectedOrderId]);

  // Update selectedOrder object when selectedOrderId changes or orders list loads
  useEffect(() => {
    if (!selectedOrderId) {
      setSelectedOrder(null);
      setOrderFetchLoading(false);
      setOrderFetchError(null);
      return;
    }

    // Check if the order is already in our loaded list
    if (orders.length > 0) {
      const found = orders.find(
        (o) =>
          String(o.id) === String(selectedOrderId) ||
          String(o.orderNumber || o.deal_number || o.deal_id) === String(selectedOrderId)
      );
      if (found) {
        setSelectedOrder(found);
        setOrderFetchLoading(false);
        setOrderFetchError(null);
        return;
      }
    }

    // If not found in list or list is empty, fetch single order directly
    fetchSingleOrder(selectedOrderId);
  }, [selectedOrderId]);

  // When orders list updates in background, sync the existing selectedOrder if open
  useEffect(() => {
    if (selectedOrderId && orders.length > 0) {
      const found = orders.find(
        (o) =>
          String(o.id) === String(selectedOrderId) ||
          String(o.orderNumber || o.deal_number || o.deal_id) === String(selectedOrderId)
      );
      if (found) {
        setSelectedOrder(found);
      }
    }
  }, [orders]);

  // Read-only order fetch
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await dealService.getMyDeals();
      const rawList = res?.data || (Array.isArray(res) ? res : []);
      const mapped = rawList.map(mapToAuthoritativeOrder);
      setOrders(mapped);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSingleOrder = async (id) => {
    if (!id || orderFetchLoading) return;
    try {
      setOrderFetchLoading(true);
      setOrderFetchError(null);
      const res = await dealService.getDealById(id);
      if (res?.data) {
        setSelectedOrder(mapToAuthoritativeOrder(res.data));
      } else {
        setOrderFetchError('Order details could not be found.');
      }
    } catch (e) {
      console.warn('Could not fetch single order:', e);
      setOrderFetchError(typeof e === 'string' ? e : e?.message || 'Failed to load order.');
    } finally {
      setOrderFetchLoading(false);
    }
  };

  // Map backend record to authoritative customer-facing Order
  const mapToAuthoritativeOrder = (d) => {
    const rawQty = parseFloat(d.quantity || d.rawQuantity || 1);
    const unitPrice = parseFloat(d.price || d.agreed_price || 0);
    const subtotal = parseFloat(d.subtotal || rawQty * unitPrice);
    const gstTax = parseFloat(d.gst_tax || subtotal * 0.18);
    const totalAmount = parseFloat(d.total_amount || subtotal + gstTax);

    const canonicalStatus = String(d.deal_status || d.canonical_status || d.status || 'CREATED').toUpperCase();
    const paymentStatus = String(d.payment_status || '').toUpperCase();
    let paymentMethod = String(d.payment_method || '').toUpperCase();
    if (!paymentMethod || paymentMethod === 'NULL') {
      if (paymentStatus === 'PAYMENT_DUE_AT_PICKUP' || canonicalStatus === 'PAYMENT_DUE_AT_PICKUP') {
        paymentMethod = 'PAY_AT_PICKUP';
      } else if (paymentStatus === 'PAYMENT_VERIFIED' || paymentStatus === 'PAYMENT_CLAIMED') {
        paymentMethod = 'DIRECT_UPI';
      }
    }
    const shipmentStatus = String(d.shipment_status || '').toUpperCase();

    // Human-readable Order Status
    let displayStatus = 'Order Created';
    let currentStage = 1; // 1: Payment, 2: Pickup, 3: Material Collection, 4: Completed

    if (canonicalStatus === 'COMPLETED' || shipmentStatus === 'PICKUP CONFIRMED') {
      displayStatus = 'Completed';
      currentStage = 4;
    } else if (canonicalStatus === 'MATERIAL_LOADED' || shipmentStatus === 'MATERIAL LOADED') {
      if (paymentMethod === 'PAY_AT_PICKUP' && paymentStatus !== 'PAYMENT_VERIFIED') {
        displayStatus = 'Material Loaded (Payment Pending)';
      } else {
        displayStatus = 'Ready for Handover';
      }
      currentStage = 3;
    } else if (canonicalStatus === 'VEHICLE_ARRIVED' || shipmentStatus === 'VEHICLE ARRIVED') {
      displayStatus = 'Vehicle Arrived';
      currentStage = 2;
    } else if (canonicalStatus === 'PICKUP_SCHEDULED' || shipmentStatus === 'PICKUP SCHEDULED') {
      displayStatus = 'Pickup Scheduled';
      currentStage = 2;
    } else if (paymentStatus === 'PAYMENT_VERIFIED') {
      displayStatus = 'Payment Confirmed';
      currentStage = 2;
    } else if (paymentMethod === 'PAY_AT_PICKUP' || paymentStatus === 'PAYMENT_DUE_AT_PICKUP') {
      displayStatus = 'Payment Due at Pickup';
      currentStage = 1;
    } else {
      displayStatus = 'Payment Required';
      currentStage = 1;
    }

    // Actual saved facility location (never hardcoded fallback)
    const facilityLocation =
      d.pickup_location ||
      d.pickupAddress ||
      d.origin_address ||
      d.manufacturer_location ||
      null;

    // Logistics / Vehicle Details (Strict: only scheduled if vehicle number is explicitly registered)
    const vehicleDetails = d.vehicle_details || d.logistics || {};
    const vehicleNumber = vehicleDetails.vehicle_number || vehicleDetails.vehicleNumber || d.vehicle_number || null;
    const vehicleType = vehicleDetails.vehicle_type || vehicleDetails.vehicleType || d.vehicle_type || null;
    const driverName = vehicleDetails.driver_name || vehicleDetails.driverName || d.driver_name || null;
    const driverPhone = vehicleDetails.driver_phone || vehicleDetails.driverPhone || d.driver_phone || null;
    const pickupDate = vehicleNumber ? (vehicleDetails.pickup_date || vehicleDetails.pickupDate || d.pickup_date || null) : null;
    const pickupTime = vehicleNumber ? (vehicleDetails.pickup_time || vehicleDetails.pickupTime || d.pickup_time || null) : null;

    const formattedOrderNumber = d.deal_number
      ? `ORDER #${String(d.deal_number).replace(/^DEAL-/, 'ECO-')}`
      : `ORDER #ECO-2026-${String(d.id).padStart(4, '0')}`;

    return {
      id: d.id,
      orderNumber: formattedOrderNumber,
      rawDealNumber: d.deal_number || `DEAL-2026-${d.id}`,
      materialName: d.material_title || d.material_name || d.material || 'Industrial Material Feedstock',
      materialCategory: d.category || 'General Industrial Waste',
      quantity: rawQty,
      unit: d.unit || 'Tons',
      unitPrice,
      subtotal,
      gstTax,
      totalAmount,
      currency: 'INR',
      displayStatus,
      canonicalStatus,
      currentStage,
      paymentStatus,
      paymentMethod,
      shipmentStatus,
      manufacturerName: d.manufacturer_name || d.seller_name || 'Manufacturer Partner',
      manufacturerCompany: d.manufacturer_company || d.seller_company_name || 'Manufacturing Facility',
      manufacturerEmail: d.manufacturer_email || null,
      manufacturerPhone: d.manufacturer_phone || null,
      buyerName: d.buyer_name || 'Enterprise Buyer',
      buyerCompany: d.buyer_company || d.buyer_company_name || 'Buyer Enterprise',
      buyerEmail: d.buyer_email || null,
      facilityLocation,
      vehicleNumber,
      vehicleType,
      driverName,
      driverPhone,
      pickupDate,
      pickupTime,
      handoverCode: d.handover_code || d.pickup_otp || null,
      createdAt: d.created_at || d.createdAt || new Date().toISOString(),
      rawRecord: d,
    };
  };

  // Navigation handlers
  const handleSelectOrder = (order) => {
    setSelectedOrderId(order.id);
    setSelectedOrder(order);
    setSearchParams({ orderId: order.id });
  };

  const handleBackToList = () => {
    setSelectedOrderId(null);
    setSelectedOrder(null);
    setSearchParams({});
  };

  // -------------------------------------------------------------
  // ACTION HANDLERS (Role-Gated Mutations)
  // -------------------------------------------------------------

  // Buyer chooses Online UPI Payment
  const handleSelectOnlinePayment = async () => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      await paymentService.selectPaymentMethod(selectedOrder.id, 'DIRECT_UPI');
      showToast('Online UPI Payment selected. Scan the manufacturer UPI QR code and submit your UTR reference.');
      setSelectedOrder((prev) => ({
        ...prev,
        paymentMethod: 'DIRECT_UPI',
        paymentStatus: 'PAYMENT_PENDING',
        displayStatus: 'Payment Required',
      }));
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Failed to select online payment method.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Buyer chooses Pay at Pickup
  const handleSelectPayAtPickup = async () => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      await paymentService.selectPaymentMethod(selectedOrder.id, 'PAY_AT_PICKUP');
      showToast('Pay at Pickup selected. Payment is due when material is ready at facility.');
      setSelectedOrder((prev) => ({
        ...prev,
        paymentMethod: 'PAY_AT_PICKUP',
        paymentStatus: 'PAYMENT_DUE_AT_PICKUP',
        displayStatus: 'Payment Due at Pickup',
      }));
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Failed to select payment method.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Buyer schedules pickup
  const handleSchedulePickup = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    if (!scheduleForm.vehicleNumber.trim()) {
      showToast('Please enter a valid transport vehicle number.', false);
      return;
    }
    if (!scheduleForm.driverName.trim()) {
      showToast('Please enter the driver name.', false);
      return;
    }
    if (!scheduleForm.driverPhone.trim()) {
      showToast('Please enter the driver contact number.', false);
      return;
    }
    if (!scheduleForm.pickupDate) {
      showToast('Please select a pickup date.', false);
      return;
    }

    try {
      setActionLoading(true);
      await dealService.schedulePickup(selectedOrder.id, {
        vehicleNumber: scheduleForm.vehicleNumber.trim().toUpperCase(),
        vehicleType: scheduleForm.vehicleType,
        driverName: scheduleForm.driverName.trim(),
        driverPhone: scheduleForm.driverPhone.trim(),
        pickupDate: scheduleForm.pickupDate,
        pickupTime: scheduleForm.pickupTime,
      });
      showToast('Pickup successfully scheduled! Transport details saved.');
      setSelectedOrder((prev) => ({
        ...prev,
        pickupDate: scheduleForm.pickupDate,
        pickupTime: scheduleForm.pickupTime,
        vehicleNumber: scheduleForm.vehicleNumber.trim().toUpperCase(),
        vehicleType: scheduleForm.vehicleType,
        driverName: scheduleForm.driverName.trim(),
        driverPhone: scheduleForm.driverPhone.trim(),
        canonicalStatus: 'PICKUP_SCHEDULED',
        displayStatus: 'Pickup Scheduled',
        currentStage: 2,
      }));
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Failed to schedule pickup.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Buyer generates handover pickup code
  const handleGenerateHandoverCode = async () => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      const res = await paymentService.generatePickupOTP(selectedOrder.id);
      const code = res?.data?.otp || res?.otp;
      if (code) {
        setSelectedOrder((prev) => ({ ...prev, handoverCode: code }));
        showToast('Pickup handover code generated. Show this code to the manufacturer.');
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate pickup code.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Manufacturer confirms vehicle arrived
  const handleConfirmVehicleArrival = async () => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      await paymentService.confirmVehicleArrival(selectedOrder.id);
      showToast('Vehicle arrival confirmed at facility.');
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Failed to confirm vehicle arrival.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Manufacturer confirms material loaded
  const handleConfirmMaterialLoaded = async () => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      await paymentService.confirmMaterialLoaded(selectedOrder.id);
      showToast('Material loading confirmed.');
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Failed to confirm material loading.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Manufacturer confirms payment received (Pay at Pickup)
  const handleConfirmPaymentReceived = async () => {
    if (!selectedOrder) return;
    try {
      setActionLoading(true);
      await paymentService.confirmPayment(selectedOrder.id);
      showToast(`Payment of ₹${selectedOrder.totalAmount.toLocaleString('en-IN')} confirmed received.`);
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Failed to confirm payment collection.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Manufacturer enters and verifies handover OTP
  const handleVerifyHandoverOtp = async (e) => {
    e.preventDefault();
    if (!handoverOtpInput.trim() || handoverOtpInput.trim().length !== 6) {
      showToast('Please enter the 6-digit code provided by the buyer.', false);
      return;
    }

    try {
      setActionLoading(true);
      await paymentService.verifyPickupOTP(selectedOrder.id, handoverOtpInput.trim());
      showToast('Pickup confirmed ✓ Order completed successfully!');
      setHandoverOtpInput('');
      await fetchOrders();
      await fetchSingleOrder(selectedOrder.id);
    } catch (err) {
      showToast(err.message || 'Invalid or unverified handover code.', false);
    } finally {
      setActionLoading(false);
    }
  };

  // Copy code helper
  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Filtered Orders List
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const q = searchTerm.toLowerCase();
      const matchSearch =
        o.orderNumber.toLowerCase().includes(q) ||
        o.materialName.toLowerCase().includes(q) ||
        o.manufacturerCompany.toLowerCase().includes(q) ||
        o.buyerCompany.toLowerCase().includes(q);

      if (!matchSearch) return false;

      if (statusFilter === 'ACTIVE') {
        return o.displayStatus !== 'Completed';
      }
      if (statusFilter === 'COMPLETED') {
        return o.displayStatus === 'Completed';
      }
      if (statusFilter === 'PAYMENT_PENDING') {
        return o.displayStatus.includes('Payment');
      }
      if (statusFilter === 'PICKUP') {
        return (
          o.displayStatus.includes('Pickup') ||
          o.displayStatus.includes('Vehicle') ||
          o.displayStatus.includes('Material') ||
          o.displayStatus.includes('Handover')
        );
      }
      return true;
    });
  }, [orders, searchTerm, statusFilter]);

  // Page title
  const pageTitle = isBuyer ? 'My Orders' : isMfg ? 'Orders' : 'Orders Desk';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 md:p-8">
      <Helmet>
        <title>{selectedOrder ? `${selectedOrder.orderNumber} | EcoExchange` : `${pageTitle} | EcoExchange`}</title>
      </Helmet>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-xl border flex items-center gap-3 ${
              toastMessage.isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300'
            }`}
          >
            {toastMessage.isSuccess ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-rose-600" />}
            <span className="text-sm font-semibold">{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto space-y-6">
        {/* ========================================================================= */}
        {/* VIEW 1: SINGLE ORDER PAGE (When an order is selected or loading on refresh) */}
        {/* ========================================================================= */}
        {selectedOrderId && !selectedOrder ? (
          orderFetchError ? (
            <div className="py-16 text-center space-y-4 bg-white dark:bg-slate-900 rounded-3xl border border-rose-200 dark:border-rose-900/60 p-8 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Unable to Load Order #{selectedOrderId}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">{orderFetchError}</p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleBackToList}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  Back to Orders List
                </button>
                <button
                  onClick={() => fetchSingleOrder(selectedOrderId)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : (
            <div className="py-24 text-center space-y-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
              <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
              <p className="text-sm text-slate-500 font-medium">Loading order #{selectedOrderId}...</p>
            </div>
          )
        ) : selectedOrder ? (
          <div className="space-y-6">
            {/* Top Navigation / Breadcrumb */}
            <div className="flex items-center justify-between">
              <button
                onClick={handleBackToList}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to all orders</span>
              </button>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>

            {/* ORDER HEADER BANNER */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-3">
                    <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                      {selectedOrder.orderNumber}
                    </h1>
                    <button
                      onClick={() => handleCopyCode(selectedOrder.orderNumber)}
                      className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      title="Copy Order ID"
                    >
                      {copiedCode ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-base text-slate-600 dark:text-slate-400 mt-1 font-medium">
                    {selectedOrder.materialName} • {selectedOrder.quantity} {selectedOrder.unit}
                  </p>
                </div>

                <div className="text-left md:text-right">
                  <div className="text-xs uppercase tracking-wider font-semibold text-slate-400">Total Order Value</div>
                  <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                    ₹{selectedOrder.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    ₹{selectedOrder.unitPrice.toLocaleString('en-IN')} / {selectedOrder.unit} • Incl. 18% GST
                  </div>
                </div>
              </div>

              {/* ------------------------------------------------------------- */}
              {/* ORDER STATUS PROGRESS TRACKER (Amazon / Flipkart Style)       */}
              {/* ------------------------------------------------------------- */}
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Progress</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Step 1: Payment */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      selectedOrder.currentStage > 1
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                        : selectedOrder.currentStage === 1
                        ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700 ring-2 ring-blue-500/20'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      {selectedOrder.currentStage > 1 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <span className={`w-2.5 h-2.5 rounded-full ${selectedOrder.currentStage === 1 ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`} />
                      )}
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">1. Payment</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedOrder.paymentStatus === 'PAYMENT_VERIFIED'
                        ? 'Payment Confirmed ✓'
                        : selectedOrder.paymentMethod === 'PAY_AT_PICKUP'
                        ? 'Pay at Pickup'
                        : 'Payment Required'}
                    </div>
                  </div>

                  {/* Step 2: Pickup */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      selectedOrder.currentStage > 2
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                        : selectedOrder.currentStage === 2
                        ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700 ring-2 ring-blue-500/20'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      {selectedOrder.currentStage > 2 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <span className={`w-2.5 h-2.5 rounded-full ${selectedOrder.currentStage === 2 ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`} />
                      )}
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">2. Pickup</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedOrder.canonicalStatus === 'VEHICLE_ARRIVED'
                        ? 'Vehicle Arrived ✓'
                        : selectedOrder.pickupDate
                        ? 'Pickup Scheduled'
                        : 'Awaiting Schedule'}
                    </div>
                  </div>

                  {/* Step 3: Material Collection */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      selectedOrder.currentStage > 3
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                        : selectedOrder.currentStage === 3
                        ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700 ring-2 ring-blue-500/20'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      {selectedOrder.currentStage > 3 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <span className={`w-2.5 h-2.5 rounded-full ${selectedOrder.currentStage === 3 ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`} />
                      )}
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">3. Material Loading</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedOrder.canonicalStatus === 'MATERIAL_LOADED' || selectedOrder.currentStage >= 4
                        ? 'Material Loaded ✓'
                        : 'Pending Loading'}
                    </div>
                  </div>

                  {/* Step 4: Completed */}
                  <div
                    className={`p-4 rounded-2xl border transition-all ${
                      selectedOrder.currentStage === 4
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      {selectedOrder.currentStage === 4 ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      )}
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">4. Handover</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {selectedOrder.currentStage === 4 ? 'Order Completed ✓' : 'Code Handover'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* CURRENT ACTION CARD (Single clear focal action)               */}
            {/* ------------------------------------------------------------- */}
            <div className="bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 rounded-3xl p-6 md:p-8 border border-indigo-200/80 dark:border-indigo-900/60 shadow-md">
              <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 mb-2">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
                Current Action Required
              </div>

              {/* ---------------- CASE 1: PAYMENT WORKSPACE (UPI / QR & PAY AT PICKUP) ---------------- */}
              {selectedOrder.currentStage === 1 && selectedOrder.paymentStatus !== 'PAYMENT_VERIFIED' && (
                <div className="space-y-4">
                  <DealPaymentCard
                    deal={selectedOrder.rawRecord || selectedOrder}
                    userRole={isMfg ? 'manufacturer' : 'buyer'}
                    onUpdate={async () => {
                      await fetchOrders();
                      await fetchSingleOrder(selectedOrder.id);
                    }}
                  />
                </div>
              )}

              {/* ---------------- CASE 2: SCHEDULE PICKUP ---------------- */}
              {((selectedOrder.currentStage === 1 && selectedOrder.paymentMethod === 'PAY_AT_PICKUP') ||
                selectedOrder.paymentStatus === 'PAYMENT_VERIFIED') &&
                !selectedOrder.pickupDate && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">Schedule Material Pickup</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {isBuyer
                          ? 'Provide the transport vehicle and driver details to collect material from the facility.'
                          : 'Waiting for buyer to schedule transport vehicle and pickup date.'}
                      </p>
                    </div>

                    {isBuyer ? (
                      <form onSubmit={handleSchedulePickup} className="space-y-4 pt-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Vehicle Number *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. TS 09 UA 4421"
                              value={scheduleForm.vehicleNumber}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, vehicleNumber: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500 uppercase"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Vehicle Type *
                            </label>
                            <select
                              value={scheduleForm.vehicleType}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, vehicleType: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="10-Wheeler Truck">10-Wheeler Truck</option>
                              <option value="Tata 407 / LCV">Tata 407 / Light Commercial</option>
                              <option value="Trailer / Flatbed">Trailer / Flatbed</option>
                              <option value="Container Truck">Container Truck</option>
                              <option value="Pickup Truck">Pickup Truck</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Driver Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Ramesh Kumar"
                              value={scheduleForm.driverName}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, driverName: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Driver Phone *
                            </label>
                            <input
                              type="tel"
                              required
                              placeholder="e.g. +91 98765 43210"
                              value={scheduleForm.driverPhone}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, driverPhone: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Pickup Date *
                            </label>
                            <input
                              type="date"
                              required
                              min={new Date().toISOString().split('T')[0]}
                              value={scheduleForm.pickupDate}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, pickupDate: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                              Pickup Time *
                            </label>
                            <input
                              type="time"
                              required
                              value={scheduleForm.pickupTime}
                              onChange={(e) => setScheduleForm({ ...scheduleForm, pickupTime: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={actionLoading}
                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
                            <span>Confirm Pickup Schedule</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl text-sm text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>The buyer will provide vehicle and driver details to schedule the pickup.</span>
                      </div>
                    )}
                  </div>
                )}

              {/* ---------------- CASE 3: VEHICLE DISPATCHED / WAITING FOR ARRIVAL ---------------- */}
              {selectedOrder.pickupDate &&
                selectedOrder.canonicalStatus !== 'VEHICLE_ARRIVED' &&
                selectedOrder.canonicalStatus !== 'MATERIAL_LOADED' &&
                selectedOrder.currentStage < 4 && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        {isMfg ? "Waiting for buyer's vehicle" : 'Pickup Scheduled'}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Vehicle <strong className="text-slate-900 dark:text-slate-200">{selectedOrder.vehicleNumber}</strong>{' '}
                        ({selectedOrder.vehicleType}) driven by{' '}
                        <strong className="text-slate-900 dark:text-slate-200">{selectedOrder.driverName}</strong> is expected on{' '}
                        <strong>{selectedOrder.pickupDate}</strong> at <strong>{selectedOrder.pickupTime}</strong>.
                      </p>
                    </div>

                    {isMfg ? (
                      <div className="pt-2">
                        <button
                          onClick={handleConfirmVehicleArrival}
                          disabled={actionLoading}
                          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                          <span>Confirm Vehicle Arrived</span>
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl text-sm text-blue-800 dark:text-blue-300 flex items-center gap-2">
                        <Truck className="w-4 h-4 text-blue-600" />
                        <span>Driver has been notified. The manufacturer will confirm arrival when the truck reaches the facility.</span>
                      </div>
                    )}
                  </div>
                )}

              {/* ---------------- CASE 4: VEHICLE ARRIVED — LOAD MATERIAL ---------------- */}
              {selectedOrder.canonicalStatus === 'VEHICLE_ARRIVED' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      {isMfg ? 'Vehicle Arrived — Load Material' : 'Vehicle at Facility'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {isMfg
                        ? `Vehicle ${selectedOrder.vehicleNumber} has arrived. Inspect and load the ${selectedOrder.quantity} ${selectedOrder.unit} onto transport.`
                        : 'Your vehicle has arrived at the manufacturer facility. The manufacturer is inspecting and loading the material.'}
                    </p>
                  </div>

                  {isMfg ? (
                    <div className="pt-2">
                      <button
                        onClick={handleConfirmMaterialLoaded}
                        disabled={actionLoading}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                        <span>Confirm Material Loaded</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 rounded-2xl text-sm text-indigo-800 dark:text-indigo-300 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-600" />
                      <span>Material loading in progress. You will be prompted once loading is complete.</span>
                    </div>
                  )}
                </div>
              )}

              {/* ---------------- CASE 5: MATERIAL LOADED — PAY AT PICKUP PAYMENT COLLECTION ---------------- */}
              {selectedOrder.canonicalStatus === 'MATERIAL_LOADED' &&
                selectedOrder.paymentMethod === 'PAY_AT_PICKUP' &&
                selectedOrder.paymentStatus !== 'PAYMENT_VERIFIED' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        {isMfg ? 'Collect Payment at Facility' : 'Material Loaded — Payment Due'}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {isMfg
                          ? `Material is loaded. Collect payment of ₹${selectedOrder.totalAmount.toLocaleString('en-IN')} from the buyer / driver.`
                          : `Material is securely loaded onto your vehicle. Hand over the agreed payment of ₹${selectedOrder.totalAmount.toLocaleString('en-IN')} to the manufacturer facility manager.`}
                      </p>
                    </div>

                    {isMfg ? (
                      <div className="pt-2">
                        <button
                          onClick={handleConfirmPaymentReceived}
                          disabled={actionLoading}
                          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          <span>Confirm Payment Received (₹{selectedOrder.totalAmount.toLocaleString('en-IN')})</span>
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-2xl text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-amber-600" />
                        <span>After payment is handed over, the manufacturer will confirm receipt and ask for your pickup code.</span>
                      </div>
                    )}
                  </div>
                )}

              {/* ---------------- CASE 6: HANDOVER OTP VERIFICATION ---------------- */}
              {selectedOrder.canonicalStatus === 'MATERIAL_LOADED' &&
                (selectedOrder.paymentStatus === 'PAYMENT_VERIFIED' || selectedOrder.paymentMethod !== 'PAY_AT_PICKUP') &&
                selectedOrder.currentStage < 4 && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">
                        {isBuyer ? 'Your Pickup Code' : 'Enter Handover Code'}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {isBuyer
                          ? 'Show this code to the manufacturer to authorize release of the material.'
                          : 'Ask the buyer for their handover code and enter it below to complete the order.'}
                      </p>
                    </div>

                    {isBuyer ? (
                      <div className="space-y-3 pt-2">
                        {selectedOrder.handoverCode ? (
                          <div className="inline-flex items-center gap-4 p-5 bg-white dark:bg-slate-800 rounded-2xl border-2 border-indigo-500 shadow-md">
                            <span className="text-3xl md:text-4xl font-black tracking-widest text-indigo-600 dark:text-indigo-400 font-mono">
                              {selectedOrder.handoverCode}
                            </span>
                            <button
                              onClick={() => handleCopyCode(selectedOrder.handoverCode)}
                              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                              title="Copy Code"
                            >
                              {copiedCode ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={handleGenerateHandoverCode}
                            disabled={actionLoading}
                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                          >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                            <span>Reveal Pickup Code</span>
                          </button>
                        )}
                        <p className="text-xs text-slate-500">
                          The manufacturer enters this code to verify and complete the handover.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleVerifyHandoverOtp} className="space-y-4 pt-2">
                        <div className="max-w-xs">
                          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                            6-Digit Pickup Code *
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            required
                            placeholder="e.g. 482910"
                            value={handoverOtpInput}
                            onChange={(e) => setHandoverOtpInput(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-2xl font-mono tracking-widest text-center font-bold focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={actionLoading || handoverOtpInput.length !== 6}
                          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          <span>Verify Code & Complete Order</span>
                        </button>
                      </form>
                    )}
                  </div>
                )}

              {/* ---------------- CASE 7: COMPLETED ---------------- */}
              {selectedOrder.currentStage === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-slate-900 dark:text-white">Order Completed ✓</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Material successfully handed over, payment confirmed, and circular lifecycle documented.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => pdfGeneratorService.generatePurchaseOrder(selectedOrder.rawRecord)}
                      className="px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Download className="w-4 h-4 text-slate-500" />
                      <span>Download Purchase Order / Invoice</span>
                    </button>
                    <button
                      onClick={() => pdfGeneratorService.generateESGCertificate(selectedOrder.rawRecord)}
                      className="px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold border border-emerald-200 dark:border-emerald-800 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-emerald-600" />
                      <span>Download ESG Impact Certificate</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ------------------------------------------------------------- */}
            {/* ORDER DETAILS & PICKUP FACILITY (2-Column Grid)               */}
            {/* ------------------------------------------------------------- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Order Details */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <Package className="w-4 h-4 text-slate-500" />
                  <h3 className="font-black text-slate-900 dark:text-white text-base">Order Details</h3>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Material</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{selectedOrder.materialName}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Quantity</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {selectedOrder.quantity} {selectedOrder.unit}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Agreed Unit Price</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{selectedOrder.unitPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })} / {selectedOrder.unit}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-t border-slate-100 dark:border-slate-800 pt-2">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{selectedOrder.subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">GST (18%)</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{selectedOrder.gstTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t-2 border-slate-100 dark:border-slate-800 text-base font-black">
                    <span className="text-slate-900 dark:text-white">Total Amount</span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ₹{selectedOrder.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Pickup Facility & Transport */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <h3 className="font-black text-slate-900 dark:text-white text-base">Pickup Information</h3>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="py-1">
                    <div className="text-xs text-slate-400 mb-0.5">Manufacturer</div>
                    <div className="font-semibold text-slate-900 dark:text-white">{selectedOrder.manufacturerCompany}</div>
                  </div>

                  <div className="py-1">
                    <div className="text-xs text-slate-400 mb-0.5">Facility Location</div>
                    {selectedOrder.facilityLocation ? (
                      <div className="font-medium text-slate-800 dark:text-slate-200 flex items-start gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <span>{selectedOrder.facilityLocation}</span>
                      </div>
                    ) : (
                      <div className="text-slate-400 italic">Pickup location not available</div>
                    )}
                  </div>

                  <div className="py-1 border-t border-slate-100 dark:border-slate-800 pt-2">
                    <div className="text-xs text-slate-400 mb-0.5">Scheduled Date & Time</div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {selectedOrder.pickupDate ? (
                        `${selectedOrder.pickupDate} at ${selectedOrder.pickupTime || '10:00'}`
                      ) : (
                        <span className="text-slate-400 font-normal">Not scheduled</span>
                      )}
                    </div>
                  </div>

                  {selectedOrder.vehicleNumber && (
                    <div className="py-1 border-t border-slate-100 dark:border-slate-800 pt-2">
                      <div className="text-xs text-slate-400 mb-0.5">Transport Details</div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {selectedOrder.vehicleNumber} ({selectedOrder.vehicleType || 'Commercial Truck'})
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Driver: {selectedOrder.driverName || 'Designated Driver'} ({selectedOrder.driverPhone || 'N/A'})
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW 2: ORDERS LIST (Amazon / Flipkart Order History Style)                */
          /* ========================================================================= */
          <div className="space-y-6">
            {/* Header with Title & Filter Tabs */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  {pageTitle}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {isBuyer
                    ? 'Track your circular material purchase orders and pickup schedules.'
                    : 'Manage orders placed by verified buyers for your material inventory.'}
                </p>
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-200/60 dark:bg-slate-800/60 rounded-2xl overflow-x-auto text-xs font-semibold">
                {['ALL', 'ACTIVE', 'PAYMENT_PENDING', 'PICKUP', 'COMPLETED'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {tab === 'ALL'
                      ? 'All Orders'
                      : tab === 'ACTIVE'
                      ? 'Active'
                      : tab === 'PAYMENT_PENDING'
                      ? 'Payment Due'
                      : tab === 'PICKUP'
                      ? 'Pickup / Logistics'
                      : 'Completed'}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders by Order #, material, company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 shadow-sm"
              />
            </div>

            {/* Orders Cards Container */}
            {loading ? (
              <div className="py-20 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                <p className="text-sm text-slate-500 font-medium">Loading your orders...</p>
              </div>
            ) : filteredOrders.length > 0 ? (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-4"
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-900 dark:text-white text-sm tracking-wide">
                          {order.orderNumber}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          order.displayStatus === 'Completed'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : order.displayStatus.includes('Payment')
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        }`}
                      >
                        {order.displayStatus}
                      </span>
                    </div>

                    {/* Card Body */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      {/* Material info */}
                      <div>
                        <div className="font-black text-base text-slate-900 dark:text-white">{order.materialName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {order.quantity} {order.unit} @ ₹{order.unitPrice.toLocaleString('en-IN')} / {order.unit}
                        </div>
                        <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" />
                          <span>{isBuyer ? order.manufacturerCompany : order.buyerCompany}</span>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div>
                        <div className="text-xs text-slate-400">Total Amount (Incl. GST)</div>
                        <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                          ₹{order.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {order.paymentMethod === 'PAY_AT_PICKUP' ? 'Pay at Pickup' : 'Online Payment'}
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="flex md:justify-end">
                        <button
                          onClick={() => handleSelectOrder(order)}
                          className="w-full md:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                          <span>View Order</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              /* Genuine Clean Empty State (Zero Fake Records) */
              <div className="py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                  <Package className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">No orders yet</h3>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    {isBuyer
                      ? 'When you request or purchase material feedstock, your active orders and pickup schedules will appear here.'
                      : 'When buyers place orders for your listed industrial materials, they will appear here.'}
                  </p>
                </div>
                {isBuyer && (
                  <button
                    onClick={() => navigate('/buyer/marketplace')}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Browse Materials
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ONLINE PAYMENT NOTICE MODAL */}
      <AnimatePresence>
        {showOnlinePaymentNotice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Online Payment Notice</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Online payment gateway integration is currently undergoing security compliance verification. Please choose{' '}
                <strong className="text-slate-900 dark:text-slate-100">Pay at Pickup</strong> to proceed with scheduling your transport and collecting the material at the facility.
              </p>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setShowOnlinePaymentNotice(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowOnlinePaymentNotice(false);
                    handleSelectPayAtPickup();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer"
                >
                  Switch to Pay at Pickup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Deals;
