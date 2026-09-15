import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageUploader } from '@/components/manufacturer/ImageUploader';
import { LocationPicker } from '@/components/common/LocationPicker';
import { Sparkles, MapPin, Leaf, CheckCircle2, AlertTriangle, AlertCircle, HelpCircle, Loader2, ShieldCheck, Info } from 'lucide-react';
import { aiService } from '@/services/aiService';


const materialTypes = [
  'Steel Scrap',
  'Fly Ash',
  'Plastic Waste',
  'Glass Waste',
  'Rubber Waste',
  'Copper Scrap',
  'Aluminium Scrap',
];

const wasteCategories = [
  'Ferrous Metals',
  'Non-Ferrous Metals',
  'Combustion By-products',
  'Polymers & Synthetics',
  'Industrial Glass',
  'Chemical Sludge',
  'Other Industrial Waste',
];

export const WasteUploadForm = ({
  formData,
  setFormData,
  images,
  setImages,
  onSubmit,
  onSaveDraft,
  submitting,
}) => {
  const [characterCount, setCharacterCount] = useState(formData.description?.length || 0);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === 'description') {
      setCharacterCount(value.length);
    }
  };




  return (
    <motion.form
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onSubmit={onSubmit}
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6"
    >
      {/* AI Suggestion Card */}
      <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/60 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
        <div className="text-xs">
          <h4 className="font-extrabold text-purple-900 dark:text-purple-200">AI Material Classifier Active</h4>
          <p className="text-purple-700 dark:text-purple-300 mt-0.5">
            Based on your selection, this listing qualifies for AI matching with regional recycling partners.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Material Type Dropdown */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Material Type
          </label>
          <select
            disabled={submitting}
            value={formData.materialType}
            onChange={(e) => handleChange('materialType', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60 cursor-pointer"
          >
            {materialTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Waste Category Dropdown */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Waste Category
          </label>
          <select
            disabled={submitting}
            value={formData.wasteCategory}
            onChange={(e) => handleChange('wasteCategory', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60 cursor-pointer"
          >
            {wasteCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quantity & Unit */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Quantity
          </label>
          <input
            type="number"
            disabled={submitting}
            value={formData.quantity}
            onChange={(e) => handleChange('quantity', e.target.value)}
            placeholder="e.g. 25"
            required
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Unit
          </label>
          <select
            disabled={submitting}
            value={formData.unit}
            onChange={(e) => handleChange('unit', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60 cursor-pointer"
          >
            <option value="Ton">Ton</option>
            <option value="Kg">Kg</option>
          </select>
        </div>
      </div>

      {/* Quality, Industry Name, Location */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Quality Grade
          </label>
          <select
            disabled={submitting}
            value={formData.quality}
            onChange={(e) => handleChange('quality', e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60 cursor-pointer"
          >
            <option value="High">High Grade</option>
            <option value="Medium">Medium Grade</option>
            <option value="Low">Low Grade</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Asking Price (₹ / {formData.unit || 'Ton'}) *
          </label>
          <input
            type="number"
            disabled={submitting}
            value={formData.expectedPrice}
            onChange={(e) => handleChange('expectedPrice', e.target.value)}
            placeholder="e.g. 850"
            required
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60"
          />
        </div>
      </div>

      {/* Warehouse / Pickup Location Picker */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
        <LocationPicker
          locationData={formData.locationData || {
            address: formData.location || '',
            city: formData.city || '',
            lat: formData.latitude || null,
            lng: formData.longitude || null,
            source: 'MANUAL',
            confirmed: Boolean(formData.latitude && formData.longitude),
          }}
          disabled={submitting}
          onChange={(loc) => {
            setFormData((prev) => ({
              ...prev,
              location: loc.address,
              locationData: loc,
            }));
          }}
          onConfirm={(loc) => {
            setFormData((prev) => ({
              ...prev,
              location: loc.address,
              locationData: loc,
            }));
          }}
        />
      </div>


      {/* Description & Character Counter */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Material Description
          </label>
          <span className="text-[10px] font-bold text-slate-400">{characterCount} / 500 chars</span>
        </div>
        <textarea
          rows={3}
          maxLength={500}
          disabled={submitting}
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Specify purity, moisture content, packing details, or special handling instructions..."
          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium disabled:opacity-60"
        />
      </div>

      {/* Drag & Drop Image Uploader */}
      <ImageUploader images={images} setImages={setImages} />

      {/* Material Images & Evidence Documentation */}
      {images.length > 0 && (
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-2 transition-all duration-300">
          <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Material Images Uploaded
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {images.length} {images.length === 1 ? 'image' : 'images'} attached
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Buyers can review the uploaded material photos, quality grades, and documentation before requesting a deal.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          disabled={submitting}
          onClick={onSaveDraft}
          className="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50"
        >
          Save Draft
        </button>

        <motion.button
          whileHover={!submitting ? { scale: 1.02 } : {}}
          whileTap={!submitting ? { scale: 0.98 } : {}}
          type="submit"
          disabled={submitting}
          className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>Submit Waste Listing</span>
          )}
        </motion.button>
      </div>

    </motion.form>
  );
};


export default WasteUploadForm;
