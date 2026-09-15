import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Building2, ShieldCheck, Edit3, Calendar, Mail, Phone, MapPin, Camera, User, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const ProfileCard = ({ company, onEdit, isEditing, onImageChange }) => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const isVerified = Boolean(user?.is_verified || user?.isVerified || company?.isVerified);
  const rawRole = (user?.role?.name || user?.role || 'Manufacturer').toString();
  const roleDisplay = rawRole.charAt(0).toUpperCase() + rawRole.slice(1).toLowerCase();

  const memberSinceYear = user?.created_at
    ? new Date(user.created_at).getFullYear()
    : '2026';

  const photoUrl = company?.avatarUrl || company?.logoUrl || user?.profile_image || user?.profileImage || '';
  const displayInitial = (
    company?.contactPerson?.[0] ||
    user?.full_name?.[0] ||
    user?.fullName?.[0] ||
    company?.name?.[0] ||
    'U'
  ).toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 transition-colors"
    >
      {/* Hidden File Input for Avatar Photo */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onImageChange) {
            onImageChange('avatar', file);
          }
        }}
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 min-w-0">
        {/* Unified Single Profile Avatar Container */}
        <div className="relative group flex-shrink-0">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-xl border-2 border-white dark:border-slate-800 overflow-hidden">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Profile Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="select-none tracking-tight">{displayInitial}</span>
            )}
          </div>

          {/* Camera Upload Button Overlay */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -right-1 p-2 rounded-2xl bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 dark:hover:bg-emerald-500 text-white shadow-lg border-2 border-white dark:border-slate-900 transition-all group-hover:scale-110 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
            title="Upload Profile Photo"
            aria-label="Upload Profile Photo"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Info Details */}
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
              {company.name || user?.company_name || user?.companyName || 'My Organization'}
            </h2>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Verified {roleDisplay}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full text-xs font-extrabold">
                <Clock className="w-3.5 h-3.5" />
                Pending Verification
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300 flex-wrap">
            <span className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {company.industry || 'Industrial Sector'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <User className="w-3.5 h-3.5 text-indigo-500" />
              Primary Contact: <strong className="text-slate-800 dark:text-slate-200">{company.contactPerson || user?.full_name || user?.fullName || 'User'}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-400 dark:text-slate-500 flex-wrap pt-0.5">
            <span>Email: <strong className="text-slate-700 dark:text-slate-300">{company.email || user?.email || 'Not provided'}</strong></span>
            {company.phone && company.phone !== 'Not provided' && (
              <>
                <span>•</span>
                <span>Phone: <strong className="text-slate-700 dark:text-slate-300">{company.phone}</strong></span>
              </>
            )}
            {company.gst && company.gst !== 'Not provided' && (
              <>
                <span>•</span>
                <span>GSTIN: <strong className="text-slate-700 dark:text-slate-300 font-mono">{company.gst}</strong></span>
              </>
            )}
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              Member Since {memberSinceYear}
            </span>
          </div>
        </div>
      </div>

      {/* Edit Trigger Button */}
      <button
        onClick={onEdit}
        className={`px-5 py-2.5 rounded-2xl font-bold text-xs shadow-md transition-all flex items-center gap-2 flex-shrink-0 ${
          isEditing
            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
            : 'bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white'
        }`}
      >
        <Edit3 className="w-4 h-4" />
        <span>{isEditing ? 'Editing Mode Active' : 'Edit Profile Details'}</span>
      </button>
    </motion.div>
  );
};

export default ProfileCard;
