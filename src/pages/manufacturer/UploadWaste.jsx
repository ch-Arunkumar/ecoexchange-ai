import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WasteUploadForm } from '@/components/manufacturer/WasteUploadForm';
import { PreviewCard } from '@/components/manufacturer/PreviewCard';
import { wasteService } from '@/services/wasteService';
import { companyService } from '@/services/companyService';
import { useAuth } from '@/context/AuthContext';

export const UploadWaste = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const userComp = user?.company || {};
  const initialAddress = userComp.address || user?.address || '';
  const initialLat = userComp.latitude || userComp.lat || user?.latitude || null;
  const initialLng = userComp.longitude || userComp.lng || user?.longitude || null;

  const [formData, setFormData] = useState({
    materialType: 'Steel Scrap',
    wasteCategory: 'Ferrous Metals',
    quantity: '',
    unit: 'Ton',
    quality: 'High',
    industryName: user?.companyName || user?.company_name || '',
    location: initialAddress || '',
    locationData: {
      address: initialAddress || '',
      city: userComp.city || user?.city || '',
      state: userComp.state || user?.state || '',
      country: userComp.country || 'India',
      postalCode: '',
      lat: initialLat ? parseFloat(initialLat) : null,
      lng: initialLng ? parseFloat(initialLng) : null,
      source: 'SAVED_PROFILE',
      confirmed: Boolean(initialLat && initialLng),
    },
    expectedPrice: '',
    availableUntil: '',
    description: '',
  });

  // Fetch real saved facility location from backend on load
  useEffect(() => {
    const loadFacilityLocation = async () => {
      try {
        const res = await companyService.getFacilityLocation();
        const fac = res?.data;
        if (fac && fac.lat && fac.lng) {
          setFormData((prev) => ({
            ...prev,
            location: fac.address || prev.location,
            locationData: {
              address: fac.address || '',
              city: fac.city || '',
              state: fac.state || '',
              country: fac.country || 'India',
              postalCode: '',
              lat: Number(fac.lat),
              lng: Number(fac.lng),
              source: 'SAVED_PROFILE',
              confirmed: true,
            },
          }));
        }
      } catch (err) {
        console.warn('Notice: facility location fetch', err);
      }
    };
    loadFacilityLocation();
  }, []);

  const [images, setImages] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);


  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation checks
    if (!formData.materialType?.trim()) {
      setErrorMessage('Material type is required');
      return;
    }
    if (!formData.wasteCategory?.trim()) {
      setErrorMessage('Waste category is required');
      return;
    }
    const qty = parseFloat(formData.quantity);
    if (isNaN(qty) || qty <= 0) {
      setErrorMessage('Quantity must be a valid positive number');
      return;
    }
    const resolvedLoc = formData.locationData?.address || formData.location;
    if (!resolvedLoc?.trim()) {
      setErrorMessage('Warehouse pickup location is required');
      return;
    }

    setSubmitting(true);

    try {
      const locData = formData.locationData || {};
      const payloadImages = images.map((img) => ({
        fileName: img.fileName || img.name || 'image.jpg',
        mimeType: img.mimeType || img.type || 'image/jpeg',
        base64: img.base64 || img.url || null,
      }));

      const payload = {
        title: formData.materialType,
        category: formData.wasteCategory,
        quantity: qty,
        unit: formData.unit || 'Tons',
        qualityGrade: formData.quality === 'High' ? 'Grade A' : formData.quality === 'Medium' ? 'Grade B' : 'Grade C',
        price: parseFloat(formData.expectedPrice) || 0,
        city: locData.city || formData.location || 'Hyderabad',
        locationAddress: locData.address || formData.location,
        locationCity: locData.city || 'Hyderabad',
        locationState: locData.state || 'Telangana',
        locationCountry: locData.country || 'India',
        locationPostalCode: locData.postalCode || '',
        locationSource: locData.source || 'MANUAL',
        latitude: locData.lat !== undefined && locData.lat !== null ? locData.lat : null,
        longitude: locData.lng !== undefined && locData.lng !== null ? locData.lng : null,
        description: formData.description,
        fileName: images[0]?.name || null,
        mimeType: images[0]?.type || null,
        images: payloadImages,
      };

      await wasteService.createMaterial(payload);

      showToast('Waste Listing Created & AI Matcher Notified Successfully');


      setTimeout(() => {
        navigate('/manufacturer/listings');
      }, 1200);
    } catch (err) {
      setErrorMessage(typeof err === 'string' ? err : err?.message || 'Failed to create waste listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };



  const handleSaveDraft = () => {
    localStorage.setItem('draft_waste_listing', JSON.stringify(formData));
    showToast('Draft Saved to Local Storage');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-3"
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
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Waste Matcher</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Upload Industrial Waste
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Provide waste details so EcoExchange AI can recommend the best industry match.
        </p>
      </div>

      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-2xl text-xs font-semibold text-red-600 dark:text-red-400 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </motion.div>
      )}

      {/* 2 Column Layout (Form 65% / Preview 35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <WasteUploadForm
            formData={formData}
            setFormData={setFormData}
            images={images}
            setImages={setImages}
            onSubmit={handleSubmit}
            onSaveDraft={handleSaveDraft}
            submitting={submitting}
          />

        </div>

        <div className="lg:col-span-5">
          <PreviewCard formData={formData} imagesCount={images.length} />
        </div>
      </div>
    </div>
  );
};

export default UploadWaste;

