import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShoppingBag,
  Calendar,
  DollarSign,
  Package,
  Send,
  Loader2,
  Image as ImageIcon,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building2,
  MapPin,
  Leaf,
} from 'lucide-react';
import { buyerRequestService } from '@/services/buyerRequestService';
import { LocationPicker } from '@/components/common/LocationPicker';
import { GoogleMapPreview } from '@/components/common/GoogleMapPreview';
import { useAuth } from '@/context/AuthContext';

export const RequestMaterialModal = ({ material, onClose, onSuccess }) => {
  if (!material) return null;

  const { user } = useAuth();
  const buyerAddress = user?.company?.address || user?.company?.city || user?.city || user?.preferred_location || '';

  const [requestedQuantity, setRequestedQuantity] = useState(material.quantityNum || material.quantity || 1);
  const [offerPrice, setOfferPrice] = useState(material.priceNum !== undefined && material.priceNum !== null ? material.priceNum : (material.price !== undefined && material.price !== null ? material.price : ''));
  const [message, setMessage] = useState('');
  const [preferredPickupDate, setPreferredPickupDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [deliveryLocation, setDeliveryLocation] = useState(
    buyerAddress
      ? {
          address: buyerAddress,
          city: user?.company?.city || user?.city || '',
          state: user?.company?.state || '',
          lat: user?.company?.latitude ? Number(user.company.latitude) : null,
          lng: user?.company?.longitude ? Number(user.company.longitude) : null,
          confirmed: true,
        }
      : {
          address: '',
          city: '',
          state: '',
          lat: null,
          lng: null,
          confirmed: false,
        }
  );


  // Extract all uploaded photos
  const rawList = Array.isArray(material.images) && material.images.length > 0
    ? material.images
    : (material.image_url ? [material.image_url] : (material.image ? [material.image] : []));

  const photoList = rawList.map((img) => (typeof img === 'string' ? img : (img.url || img.secureUrl || img.base64))).filter(Boolean);
  const activePhoto = photoList[activePhotoIdx] || photoList[0] || 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=1200';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!requestedQuantity || !offerPrice) {
      setError('Please provide requested quantity and offer price.');
      return;
    }

    setLoading(true);

    try {
      await buyerRequestService.createRequest({
        materialId: material.id,
        title: material.name || material.title,
        requestedQuantity: parseFloat(requestedQuantity),
        offerPrice: parseFloat(offerPrice),
        message,
        preferredPickupDate,
        manufacturerId: material.company_id || 1,
      });

      onSuccess(material);
      onClose();
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs"
        />

        {/* Lightbox Zoom Modal */}
        {lightboxOpen && (
          <div
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-60 bg-black/90 flex flex-col items-center justify-center p-4 cursor-zoom-out"
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={activePhoto}
              alt="Full Resolution Material Evidence"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
            <p className="text-xs text-white/70 mt-3 font-semibold">
              Photo {activePhotoIdx + 1} of {photoList.length || 1} • Click anywhere to close zoom
            </p>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full p-6 sm:p-8 z-10 space-y-6 max-h-[92vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Issue Purchase Bid</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Request {material.name || material.title}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Dedicated Uploaded Photos & Material Evidence Module */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Uploaded Material Photos & Evidence
                </span>
              </div>
              <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-extrabold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                {photoList.length > 0 ? `${photoList.length} Attached Photo(s)` : 'Verified Listing'}
              </span>
            </div>

            {/* Main Interactive Photo Viewer */}
            <div className="relative h-52 sm:h-60 rounded-2xl overflow-hidden bg-slate-950 group shadow-inner border border-slate-200/60 dark:border-slate-700/60">
              <img
                src={activePhoto}
                alt={material.name || material.title}
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />

              {/* Zoom Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute top-3 right-3 p-2 bg-slate-900/80 hover:bg-slate-900 text-white rounded-xl backdrop-blur-md transition-all text-xs font-bold flex items-center gap-1 shadow-md cursor-pointer"
                title="Click to Zoom Full Screen"
              >
                <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px]">Zoom Photo</span>
              </button>

              {/* Prev / Next Controls if multiple photos */}
              {photoList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : photoList.length - 1))}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900/80 text-white rounded-full hover:bg-emerald-600 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((prev) => (prev < photoList.length - 1 ? prev + 1 : 0))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-slate-900/80 text-white rounded-full hover:bg-emerald-600 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Bottom Specs Bar */}
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-[11px] font-bold">
                <div className="flex items-center gap-2 truncate">
                  <span className="bg-emerald-600/90 px-2 py-0.5 rounded-lg">
                    {material.category || 'Ferrous Metals'}
                  </span>
                  <span className="text-slate-300 truncate">
                    Stock: {material.quantity || material.quantityNum || 'Available'}
                  </span>
                </div>
                <span className="bg-slate-900/80 px-2 py-0.5 rounded-lg border border-white/10 shrink-0">
                  {material.price || `₹${material.priceNum || 'Negotiable'}`}
                </span>
              </div>
            </div>

            {/* Thumbnails Carousel / Selector Strip */}
            {photoList.length > 1 && (
              <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1">
                {photoList.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      activePhotoIdx === idx
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30 scale-105'
                        : 'border-slate-200 dark:border-slate-700 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Supplier & Warehouse Metadata */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
              <div className="flex items-center gap-1.5 truncate">
                <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{material.manufacturer || material.company_name || 'Verified Supplier'}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{material.location || material.city || 'Hyderabad'}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">


            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Requested Qty ({material.unit || 'Tons'})
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Package className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    value={requestedQuantity}
                    onChange={(e) => setRequestedQuantity(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Offer Price (₹)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <input
                    type="number"
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    required
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Preferred Pickup Date
              </label>
              <input
                type="date"
                value={preferredPickupDate}
                onChange={(e) => setPreferredPickupDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Buyer Delivery Facility Location Picker & Route Shower */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Buyer Delivery / Processing Location
                </label>
                <button
                  type="button"
                  onClick={() => setShowLocationPicker(!showLocationPicker)}
                  className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3 h-3" />
                  <span>{showLocationPicker ? 'Hide Map Picker' : 'Change on Map'}</span>
                </button>
              </div>

              {showLocationPicker ? (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <LocationPicker
                    locationData={deliveryLocation}
                    onChange={(loc) => setDeliveryLocation(loc)}
                    onConfirm={(loc) => {
                      setDeliveryLocation({ ...loc, confirmed: true });
                      setShowLocationPicker(false);
                    }}
                  />
                </div>
              ) : (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 font-medium">
                  <div className="flex items-center gap-2 truncate">
                    <Building2 className="w-4 h-4 text-blue-500 shrink-0" />
                    <span className="truncate">{deliveryLocation.address}</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 border border-emerald-200 dark:border-emerald-800 rounded-md shrink-0">
                    Confirmed
                  </span>
                </div>
              )}

              {/* Connected Route Map Shower */}
              <GoogleMapPreview
                origin={material.locationAddress || material.location || material.city || null}
                destination={deliveryLocation.address || null}
                buyerFacilityName={user?.company?.company_name || user?.companyName || null}
                originCoords={
                  material.latitude && material.longitude
                    ? { lat: Number(material.latitude), lng: Number(material.longitude) }
                    : null
                }
                destinationCoords={
                  deliveryLocation.lat && deliveryLocation.lng
                    ? { lat: Number(deliveryLocation.lat), lng: Number(deliveryLocation.lng) }
                    : null
                }
                distanceText={material.distance || null}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Message / Logistics Note
              </label>

              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="State your logistics preference or intended application..."
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Submit Request to Manufacturer</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default RequestMaterialModal;
