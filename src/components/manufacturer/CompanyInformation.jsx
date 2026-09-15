import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Building, Mail, Phone, Globe, MapPin, User, FileText, CheckCircle2, RotateCcw, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { LocationPicker } from '@/components/common/LocationPicker';
import { companyService } from '@/services/companyService';

export const CompanyInformation = ({ company, onSave, onCancel }) => {
  const { user, updateAuthUser } = useAuth();
  const [formData, setFormData] = useState(company);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingLocation, setIsSavingLocation] = useState(false);
  const [locationSaveSuccess, setLocationSaveSuccess] = useState(null);
  const [locationSaveError, setLocationSaveError] = useState(null);

  const rawRole = (user?.role?.name || user?.role || 'Manufacturer').toString().toLowerCase();
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const isBuyer = rawRole === 'buyer';

  useEffect(() => {
    setFormData(company);
  }, [company]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.contactPerson?.trim()) {
      newErrors.contactPerson = 'Full name is required';
    }
    if (!formData.email?.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Valid email address is required';
    }
    if (!isAdmin && !formData.name?.trim()) {
      newErrors.name = isBuyer ? 'Organization name is required' : 'Company name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSave(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLocationChange = (loc) => {
    setFormData((prev) => ({
      ...prev,
      address: loc.address || prev.address,
      city: loc.city || prev.city,
      state: loc.state || prev.state,
      country: loc.country || prev.country || 'India',
      latitude: loc.lat !== undefined ? loc.lat : prev.latitude,
      longitude: loc.lng !== undefined ? loc.lng : prev.longitude,
      lat: loc.lat !== undefined ? loc.lat : prev.lat,
      lng: loc.lng !== undefined ? loc.lng : prev.lng,
    }));
    setLocationSaveSuccess(null);
    setLocationSaveError(null);
  };

  const handleSaveFacilityLocation = async (loc) => {
    if (!loc?.lat || !loc?.lng) {
      setLocationSaveError('Please select a valid location on the map before saving.');
      return;
    }

    setIsSavingLocation(true);
    setLocationSaveSuccess(null);
    setLocationSaveError(null);

    try {
      const res = await companyService.saveFacilityLocation({
        lat: Number(loc.lat),
        lng: Number(loc.lng),
        address: loc.address || formData.address || '',
        city: loc.city || formData.city || '',
        state: loc.state || formData.state || '',
        country: loc.country || formData.country || 'India',
      });

      const updatedData = res?.data || res;
      setFormData((prev) => ({
        ...prev,
        address: updatedData.address || prev.address,
        city: updatedData.city || prev.city,
        state: updatedData.state || prev.state,
        country: updatedData.country || prev.country,
        latitude: updatedData.lat,
        longitude: updatedData.lng,
        lat: updatedData.lat,
        lng: updatedData.lng,
      }));

      // Update global auth user state so deal maps and requirement modals update immediately
      if (updateAuthUser) {
        updateAuthUser({
          company: {
            ...(user?.company || {}),
            address: updatedData.address || formData.address,
            city: updatedData.city || formData.city,
            state: updatedData.state || formData.state,
            country: updatedData.country || formData.country,
            latitude: updatedData.lat,
            longitude: updatedData.lng,
          },
        });
      }

      setLocationSaveSuccess('Facility location saved successfully.');
      setTimeout(() => setLocationSaveSuccess(null), 4000);
    } catch (err) {
      setLocationSaveError(err.message || 'Unable to save facility location. Please try again.');
    } finally {
      setIsSavingLocation(false);
    }
  };

  const handleReset = () => {
    setFormData(company);
    setErrors({});
    setLocationSaveSuccess(null);
    setLocationSaveError(null);
    if (onCancel) onCancel();
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6 transition-colors"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            {isAdmin ? 'Administrator Personal Profile' : isBuyer ? 'Buyer Organization & Contact Profile' : 'Company & Contact Profile'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isAdmin
              ? 'Update your administrator account name, email address, contact information & bio'
              : 'Manage official corporate entity credentials, GSTIN, primary contact officer & facility location'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs font-semibold">
        {/* Full Name / Primary Contact */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            {isAdmin ? 'Full Name *' : 'Primary Contact Officer *'}
          </label>
          <input
            type="text"
            name="contactPerson"
            value={formData.contactPerson || ''}
            onChange={handleChange}
            placeholder="Your full name"
            className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium ${
              errors.contactPerson ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          {errors.contactPerson && <p className="text-[10px] text-rose-500 font-bold mt-1">{errors.contactPerson}</p>}
        </div>

        {/* Email Address */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email || ''}
            onChange={handleChange}
            placeholder="name@company.com"
            className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium ${
              errors.email ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
            }`}
          />
          {errors.email && <p className="text-[10px] text-rose-500 font-bold mt-1">{errors.email}</p>}
        </div>

        {/* Phone Number */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Phone Number
          </label>
          <input
            type="text"
            name="phone"
            value={formData.phone || ''}
            onChange={handleChange}
            placeholder="+91 Phone Number"
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
          />
        </div>

        {/* Company / Organization Name (For Non-Admin) */}
        {!isAdmin && (
          <div>
            <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
              {isBuyer ? 'Buyer Organization Name *' : 'Company Registered Name *'}
            </label>
            <input
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleChange}
              placeholder={isBuyer ? "Procurement Corp Ltd" : "Industrial Manufacturing Pvt Ltd"}
              className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium ${
                errors.name ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            {errors.name && <p className="text-[10px] text-rose-500 font-bold mt-1">{errors.name}</p>}
          </div>
        )}

        {/* Industry Sector (For Non-Admin) */}
        {!isAdmin && (
          <div>
            <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
              Industry Sector
            </label>
            <input
              type="text"
              name="industry"
              value={formData.industry || ''}
              onChange={handleChange}
              placeholder="e.g. Non-Ferrous Metallurgy, Plastics, Cement"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
            />
          </div>
        )}

        {/* GSTIN (For Non-Admin) */}
        {!isAdmin && (
          <div>
            <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
              GSTIN Identification Number
            </label>
            <input
              type="text"
              name="gst"
              value={formData.gst === 'Not provided' ? '' : formData.gst || ''}
              onChange={handleChange}
              placeholder="36AAACB1234F1Z9 (Optional)"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
            />
          </div>
        )}

        {/* Website (For Non-Admin) */}
        {!isAdmin && (
          <div>
            <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
              Website URL
            </label>
            <input
              type="text"
              name="website"
              value={formData.website || ''}
              onChange={handleChange}
              placeholder="https://example.com"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
            />
          </div>
        )}

        {/* Address (For Non-Admin) */}
        {!isAdmin && (
          <div className="sm:col-span-2">
            <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
              Registered Facility Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address || ''}
              onChange={handleChange}
              placeholder="Industrial Development Area"
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
            />
          </div>
        )}

        {/* City */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            City
          </label>
          <input
            type="text"
            name="city"
            value={formData.city || ''}
            onChange={handleChange}
            placeholder="Hyderabad"
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
          />
        </div>

        {/* State */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            State / Region
          </label>
          <input
            type="text"
            name="state"
            value={formData.state || ''}
            onChange={handleChange}
            placeholder="Telangana, India"
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
          />
        </div>

        {/* Facility Location Section (For Non-Admin) */}
        {!isAdmin && (
          <div className="sm:col-span-2 pt-4 pb-2 border-t border-slate-100 dark:border-slate-800">
            <div className="mb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                <MapPin className="w-4 h-4" />
                <span>Facility Location</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Pin your exact industrial facility location. This location will be used for material matching, logistics, pickup coordination, and deal maps.
              </p>
            </div>

            <LocationPicker
              locationData={{
                address: formData.address || '',
                city: formData.city || '',
                state: formData.state || '',
                country: formData.country || 'India',
                lat: formData.latitude !== null && formData.latitude !== undefined && !isNaN(Number(formData.latitude)) ? Number(formData.latitude) : (formData.lat !== null && formData.lat !== undefined && !isNaN(Number(formData.lat)) ? Number(formData.lat) : null),
                lng: formData.longitude !== null && formData.longitude !== undefined && !isNaN(Number(formData.longitude)) ? Number(formData.longitude) : (formData.lng !== null && formData.lng !== undefined && !isNaN(Number(formData.lng)) ? Number(formData.lng) : null),
                confirmed: Boolean((formData.latitude || formData.lat) && (formData.longitude || formData.lng)),
              }}
              onChange={handleLocationChange}
              onSave={handleSaveFacilityLocation}
              isSaving={isSavingLocation}
              saveSuccessMessage={locationSaveSuccess}
              saveButtonText="Save Location"
              placeholder="Search facility location (street, industrial area, city, PIN code)..."
            />
            {locationSaveError && (
              <p className="text-xs text-rose-600 dark:text-rose-400 mt-2 font-medium">
                {locationSaveError}
              </p>
            )}
          </div>
        )}

        {/* Description / Bio */}
        <div className="sm:col-span-2">
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            {isAdmin ? 'Admin Notes / Bio' : 'Company Overview & Capabilities'}
          </label>
          <textarea
            rows={3}
            name="description"
            value={formData.description || ''}
            onChange={handleChange}
            placeholder="Provide a brief summary..."
            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleReset}
          className="px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-all flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white dark:text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>
    </motion.form>
  );
};

export default CompanyInformation;
