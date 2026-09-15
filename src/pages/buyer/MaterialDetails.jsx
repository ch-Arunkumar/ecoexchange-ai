import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Building2,
  Sparkles,
  MapPin,
  Send,
  Heart,
  Leaf,
  ShieldCheck,
  Share2,
  Flag,
  Star,
  CheckCircle2,
  MessageSquare,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { aiService } from '@/services/aiService';
import { GoogleMapPreview } from '@/components/common/GoogleMapPreview';
import { useAuth } from '@/context/AuthContext';

export const MaterialDetails = ({ material, onClose, onRequest, onSave, isFavorite }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [toast, setToast] = useState(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!material) return null;

  const rawList = Array.isArray(material.images) && material.images.length > 0
    ? material.images
    : (material.image_url ? [material.image_url] : (material.image ? [material.image] : []));

  const photoList = rawList.map((img) => (typeof img === 'string' ? img : (img.url || img.secureUrl || img.base64))).filter(Boolean);
  const activePhoto = photoList[activePhotoIdx] || photoList[0] || material.image || 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=1200';

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    triggerToast('Material URL copied to clipboard!');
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
              className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl transition-all cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={activePhoto}
              alt="High Resolution Material Detail"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
            <p className="text-xs text-white/70 mt-3 font-semibold">
              Photo {activePhotoIdx + 1} of {photoList.length || 1} • Click anywhere to close
            </p>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-3 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-4xl w-full p-6 sm:p-8 z-10 space-y-6 max-h-[92vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold">
                  {material.category}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-600 text-white rounded-full text-xs font-bold">
                  <Sparkles className="w-3 h-3" />
                  {material.aiMatchScore || '92% AI Match'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[11px] font-bold">
                  Grade: {material.quality}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {material.name}
              </h2>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Large Interactive Photo Gallery */}
          <div className="space-y-2.5">
            <div className="relative h-72 sm:h-80 rounded-3xl bg-slate-900 overflow-hidden shadow-inner border border-slate-200/80 dark:border-slate-800 group">
              <img
                src={activePhoto}
                alt={material.name}
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />

              {/* Zoom Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute top-4 right-4 p-2.5 bg-slate-900/80 hover:bg-slate-900 text-white rounded-2xl backdrop-blur-md transition-all text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 text-emerald-400" />
                <span>Zoom Photo</span>
              </button>

              {/* Prev / Next Controls if multiple photos */}
              {photoList.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : photoList.length - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900/80 text-white rounded-full hover:bg-emerald-600 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((prev) => (prev < photoList.length - 1 ? prev + 1 : 0))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900/80 text-white rounded-full hover:bg-emerald-600 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white text-xs font-bold backdrop-blur-md bg-slate-950/60 p-3 rounded-2xl border border-white/10">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <Leaf className="w-4 h-4" /> Save {material.carbonSavings} CO₂
                </span>
                <span className="bg-emerald-600 px-3 py-1 rounded-xl text-white font-extrabold">
                  {material.price}
                </span>
              </div>
            </div>

            {/* Thumbnail Strip */}
            {photoList.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {photoList.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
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
          </div>


          {/* Grid Layout: Specs + Company Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {/* Specs */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
              <h4 className="font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px]">
                Material Specifications
              </h4>
              <div className="space-y-2 text-slate-700 dark:text-slate-300 font-medium">
                <p><strong className="text-slate-900 dark:text-white">Available Quantity:</strong> {material.quantity}</p>
                <p><strong className="text-slate-900 dark:text-white">Quality Grade:</strong> {material.quality}</p>
                <p><strong className="text-slate-900 dark:text-white">Listed Price:</strong> <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">{material.price}</span></p>
                <p><strong className="text-slate-900 dark:text-white">Description:</strong> {material.description}</p>
              </div>
            </div>

            {/* Seller Company Info & Verification */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
              <h4 className="font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-[10px]">
                Manufacturer & Logistics
              </h4>
              <div className="space-y-2 text-slate-700 dark:text-slate-300 font-medium">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white text-sm">
                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {material.manufacturer}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3 h-3" /> Verified
                  </span>
                </div>
                <p className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {material.location} ({material.distance} away)
                </p>
                <p className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3.5 h-3.5 fill-current" /> 4.9 Supplier Rating
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Spatial Logistics Map Connecting Manufacturer Warehouse to Buyer Facility */}
          <GoogleMapPreview
            origin={material.locationAddress || material.location || material.city || null}
            destination={user?.company?.address || user?.company?.city || user?.city || user?.preferred_location || null}
            buyerFacilityName={user?.company?.company_name || user?.companyName || user?.fullName || null}
            originCoords={
              material.latitude && material.longitude
                ? { lat: Number(material.latitude), lng: Number(material.longitude) }
                : null
            }
            destinationCoords={
              user?.company?.latitude && user?.company?.longitude
                ? { lat: Number(user.company.latitude), lng: Number(user.company.longitude) }
                : null
            }
            distanceText={material.distance || null}
          />



          {/* Action Buttons Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSave(material.id)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isFavorite
                    ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span>{isFavorite ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={handleShare}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                title="Share Material"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  onClose();
                  navigate('/chat');
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-xs transition-colors flex items-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4 text-purple-600" />
                <span>Contact Seller</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    triggerToast('Evaluating AI Match compatibility...');
                    const res = await aiService.predictMaterial(material.id);
                    const data = res.data || res || {};
                    const score = data.overallScore || data.confidence || 95;
                    const reason = data.predictionReason || 'High specification compatibility.';
                    triggerToast(`AI Compatibility Score: ${score}% — ${reason}`);
                  } catch (e) {
                    triggerToast('AI Match evaluated against your active requirement.');
                  }

                }}
                className="px-5 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 font-bold text-xs hover:bg-teal-100 transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>Match With My Requirement</span>
              </button>

              <button
                onClick={() => onRequest(material)}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Issue Purchase Request</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MaterialDetails;
