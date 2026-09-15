import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Truck, Calendar, Clock, User, Phone, MapPin, AlertCircle, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';

export const ArrangePickupModal = ({ deal, isOpen, onClose, onPickupScheduled }) => {
  if (!isOpen || !deal) return null;

  const todayStr = new Date().toISOString().split('T')[0];

  const existingLogistics = deal.logistics || deal.vehicle_details || {};

  const [vehicleType, setVehicleType] = useState(existingLogistics.vehicleType || 'Flatbed Truck (10-Ton)');
  const [vehicleNumber, setVehicleNumber] = useState(existingLogistics.vehicleNumber || '');
  const [driverName, setDriverName] = useState(existingLogistics.driverName || existingLogistics.contactName || '');
  const [driverContact, setDriverContact] = useState(existingLogistics.driverContact || existingLogistics.contactNumber || '');
  const [pickupDate, setPickupDate] = useState(existingLogistics.pickupDate || todayStr);
  const [pickupTime, setPickupTime] = useState(existingLogistics.pickupTime || '10:00 AM');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!vehicleType.trim()) {
      setError('Please select or specify the vehicle type.');
      return;
    }
    if (!vehicleNumber.trim()) {
      setError('Please enter the vehicle registration number (e.g., TS-09-EA-2026).');
      return;
    }
    if (!driverName.trim()) {
      setError('Please enter the driver or logistics contact name.');
      return;
    }
    if (!driverContact.trim()) {
      setError('Please enter the driver or contact phone number.');
      return;
    }
    if (!pickupDate) {
      setError('Please select a pickup date.');
      return;
    }

    const selectedDate = new Date(pickupDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      setError('Pickup date cannot be in the past. Please select a valid future date.');
      return;
    }

    try {
      setLoading(true);
      await onPickupScheduled({
        vehicleType: vehicleType.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        driverName: driverName.trim(),
        driverContact: driverContact.trim(),
        pickupDate,
        pickupTime,
      });
      onClose();
    } catch (err) {
      setError(typeof err === 'string' ? err : err.message || 'Failed to schedule pickup');
    } finally {
      setLoading(false);
    }
  };

  const pickupLocation = deal.pickupAddress || deal.location || 'Manufacturer Warehouse Facility, Hyderabad';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 sm:p-8 z-10 space-y-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Modal Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 rounded-full text-xs font-black uppercase tracking-wider">
                <Truck className="w-3.5 h-3.5" />
                <span>Buyer Arranged Transportation</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Arrange Material Pickup
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Provide your transport vehicle details for Deal #{deal.id || deal.deal_id}.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Alert / Notice */}
          <div className="p-3.5 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-900/60 text-xs font-semibold text-cyan-900 dark:text-cyan-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
            <span>
              <strong>Buyer Self-Transport Policy:</strong> The buyer arranges their own freight vehicle. The manufacturer will verify the vehicle plate and load the material at the warehouse.
            </span>
          </div>

          {/* Pickup Origin Location Display */}
          <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-1.5">
            <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block">
              Pickup Origin (Manufacturer Facility)
            </span>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{pickupLocation}</span>
            </div>
            <div className="text-[11px] text-slate-500">
              Material: <strong className="text-slate-700 dark:text-slate-300">{deal.material || deal.material_name}</strong> ({deal.quantity})
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Vehicle Type */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Vehicle Type *
                </label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Flatbed Truck (10-Ton)">Flatbed Truck (10-Ton)</option>
                  <option value="Tata 407 (Light Cargo)">Tata 407 (Light Cargo)</option>
                  <option value="Closed Freight Container (20-Ton)">Closed Freight Container (20-Ton)</option>
                  <option value="Dump Truck / Tipper">Dump Truck / Tipper</option>
                  <option value="E-Rickshaw Cargo / Mini Van">E-Rickshaw Cargo / Mini Van</option>
                  <option value="Heavy Industrial Trailer">Heavy Industrial Trailer</option>
                </select>
              </div>

              {/* Vehicle Registration Number */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Vehicle Plate / Reg Number *
                </label>
                <input
                  type="text"
                  placeholder="e.g. TS-09-EA-2026"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Driver / Contact Name */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Driver / Contact Name *
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Kumar"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Driver Phone Number */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Contact Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="tel"
                    placeholder="e.g. +91 98765 12345"
                    value={driverContact}
                    onChange={(e) => setDriverContact(e.target.value)}
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Pickup Date */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Pickup Date *
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="date"
                    min={todayStr}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Pickup Time Slot */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Pickup Time Slot *
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <select
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="09:00 AM">09:00 AM (Morning Slot)</option>
                    <option value="10:30 AM">10:30 AM (Morning Slot)</option>
                    <option value="01:00 PM">01:00 PM (Afternoon Slot)</option>
                    <option value="03:30 PM">03:30 PM (Afternoon Slot)</option>
                    <option value="05:00 PM">05:00 PM (Evening Slot)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Confirm & Schedule Pickup</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ArrangePickupModal;
