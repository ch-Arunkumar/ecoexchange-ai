import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import {
  Settings as SettingsIcon,
  CheckCircle2,
  Building2,
  Lock,
  Sliders,
  FileCheck,
  AlertTriangle,
  User,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { ProfileCard } from '@/components/manufacturer/ProfileCard';
import { CompanyInformation } from '@/components/manufacturer/CompanyInformation';
import { SecuritySettings } from '@/components/manufacturer/SecuritySettings';
import { BusinessVerification } from '@/components/manufacturer/BusinessVerification';
import { ThemePreferences } from '@/components/manufacturer/ThemePreferences';
import { AccountSettings } from '@/components/manufacturer/AccountSettings';
import { useAuth } from '@/context/AuthContext';
import { userService } from '@/services/userService';
import { companyService } from '@/services/companyService';
import { uploadService } from '@/services/uploadService';
import { ManufacturerPaymentSettings } from '@/components/manufacturer/ManufacturerPaymentSettings';
import { QrCode } from 'lucide-react';

export const Settings = () => {
  const { user, updateAuthUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState('success');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  const rawRole = (user?.role?.name || user?.role || 'Manufacturer').toString().toLowerCase().trim();
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const isBuyer = rawRole === 'buyer';

  const [company, setCompany] = useState({
    name: user?.company_name || user?.companyName || '',
    logoText: (user?.company_name || user?.companyName || user?.full_name || 'E')[0]?.toUpperCase() || 'E',
    logoUrl: '',
    avatarUrl: '',
    industry: '',
    contactPerson: user?.full_name || user?.fullName || '',
    contactTitle: isAdmin ? 'Platform Administrator' : isBuyer ? 'Procurement Lead' : 'Plant Operations Manager',
    gst: '',
    regNo: '',
    email: user?.email || '',
    phone: user?.phone || '',
    website: '',
    address: '',
    city: '',
    state: '',
    description: '',
    verification_status: user?.is_verified ? 'Verified' : 'Pending Verification',
    isVerified: Boolean(user?.is_verified),
  });

  const [companyId, setCompanyId] = useState(() => user?.companyId || user?.company_id || null);

  // Fetch live database user and company record on mount
  useEffect(() => {
    let isMounted = true;

    const fetchDatabaseProfile = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // 1. Fetch User Record
        const userRes = await userService.getUser(user.id);
        const u = userRes.data || userRes;

        let compData = {};
        const canonicalCompId = u?.company_id || user?.company_id || user?.companyId;
        if (canonicalCompId) {
          setCompanyId(canonicalCompId);
        }

        // 2. Fetch Company Record if available
        if (canonicalCompId) {
          try {
            const compRes = await companyService.getCompany(canonicalCompId);
            compData = compRes.data || compRes || {};
          } catch (compErr) {
            console.warn('Company fetch notice:', compErr);
          }
        }

        if (isMounted) {
          const compName = compData.company_name || u.company_name || user?.company_name || user?.companyName || (isAdmin ? 'Admin Administration' : 'My Organization');
          const contactName = u.full_name || u.fullName || user?.full_name || user?.fullName || 'User';

          setCompany({
            name: compName,
            logoText: (compName[0] || contactName[0] || 'E').toUpperCase(),
            logoUrl: u.profile_image || '',
            avatarUrl: u.profile_image || '',
            industry: compData.industry || u.industry || (isAdmin ? 'Platform Governance' : 'Industrial Circular Trade'),
            contactPerson: contactName,
            contactTitle: isAdmin ? 'Platform Administrator' : isBuyer ? 'Procurement Lead' : 'Plant Operations Manager',
            gst: compData.gst_number || '',
            regNo: compData.business_license || '',
            email: u.email || user?.email || '',
            phone: u.phone || user?.phone || '',
            website: compData.website || '',
            address: compData.address || '',
            city: compData.city || u.city || '',
            state: compData.state || u.state || '',
            country: compData.country || 'India',
            latitude: compData.latitude !== null && compData.latitude !== undefined ? Number(compData.latitude) : null,
            longitude: compData.longitude !== null && compData.longitude !== undefined ? Number(compData.longitude) : null,
            lat: compData.latitude !== null && compData.latitude !== undefined ? Number(compData.latitude) : null,
            lng: compData.longitude !== null && compData.longitude !== undefined ? Number(compData.longitude) : null,
            description: compData.description || '',
            verification_status: compData.verification_status || (u.is_verified ? 'Verified' : 'Pending Verification'),
            isVerified: Boolean(u.is_verified || user?.is_verified),
          });
        }
      } catch (err) {
        console.warn('Failed to load profile data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDatabaseProfile();
    return () => { isMounted = false; };
  }, [user?.id]);

  const showToast = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSaveProfile = async (updated) => {
    try {
      // 1. Update user record via backend REST API
      if (user?.id) {
        await userService.updateUser(user.id, {
          fullName: updated.contactPerson,
          email: updated.email,
          phone: updated.phone,
        });
      }

      // 2. Update company record if non-admin and companyId exists
      const targetCompId = companyId || user?.companyId || user?.company_id;
      if (targetCompId && !isAdmin) {
        await companyService.updateCompany(targetCompId, {
          companyName: updated.name,
          industry: updated.industry,
          address: updated.address,
          city: updated.city,
          state: updated.state,
          website: updated.website,
          description: updated.description,
          gstNumber: updated.gst,
          latitude: updated.latitude !== undefined ? updated.latitude : updated.lat,
          longitude: updated.longitude !== undefined ? updated.longitude : updated.lng,
        });
      }

      // 3. Update global AuthContext user state so it reflects everywhere immediately
      updateAuthUser({
        fullName: updated.contactPerson,
        full_name: updated.contactPerson,
        email: updated.email,
        phone: updated.phone,
        companyName: updated.name,
        company_name: updated.name,
        company: {
          ...(user?.company || {}),
          address: updated.address,
          city: updated.city,
          state: updated.state,
          latitude: updated.latitude !== undefined ? updated.latitude : updated.lat,
          longitude: updated.longitude !== undefined ? updated.longitude : updated.lng,
        },
      });

      setCompany((prev) => ({
        ...prev,
        ...updated,
        name: updated.name || prev.name,
        contactPerson: updated.contactPerson || prev.contactPerson,
        email: updated.email || prev.email,
        phone: updated.phone || prev.phone,
      }));

      setIsEditing(false);
      showToast('Profile and settings updated successfully in database!');
    } catch (err) {
      console.error('Failed to save settings:', err);
      showToast(typeof err === 'string' ? err : 'Unable to save changes. Please try again.', 'error');
    }
  };

  const handleImageChange = async (type, file) => {
    if (!file) return;

    // 1. Validate file format & size
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      showToast('Please select a valid image file (JPG, PNG, or WebP).', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('Image size must be less than 10MB.', 'error');
      return;
    }

    // 2. Immediate local preview for responsive UX
    const previewUrl = URL.createObjectURL(file);
    const previousAvatar = company.avatarUrl || user?.profile_image || '';
    setCompany((prev) => ({
      ...prev,
      avatarUrl: previewUrl,
      logoUrl: previewUrl,
    }));

    try {
      showToast('Uploading profile photo to secure storage...', 'info');

      // 3. Upload file to backend / Cloudinary persistent storage
      const res = await uploadService.uploadProfileAvatar(file);
      const secureUrl = res.data?.secureUrl || res.secureUrl || previewUrl;

      // 4. Update user record in PostgreSQL database
      if (user?.id) {
        await userService.updateUser(user.id, {
          profileImage: secureUrl,
          profile_image: secureUrl,
        });
      }

      // 5. Update global AuthContext state so avatar updates across header & dropdowns immediately
      updateAuthUser({
        profileImage: secureUrl,
        profile_image: secureUrl,
      });

      // 6. Set permanent URL in component state
      setCompany((prev) => ({
        ...prev,
        avatarUrl: secureUrl,
        logoUrl: secureUrl,
      }));

      showToast('Profile photo updated and saved permanently to your profile!');
    } catch (err) {
      console.error('Failed to upload profile photo:', err);
      // Revert to previous photo on failure
      setCompany((prev) => ({
        ...prev,
        avatarUrl: previousAvatar,
        logoUrl: previousAvatar,
      }));
      showToast(typeof err === 'string' ? err : err.message || 'Failed to upload photo. Please try again.', 'error');
    }
  };

  // Role-Aware Navigation Tabs
  const getTabsForRole = () => {
    if (isAdmin) {
      return [
        { key: 'profile', label: 'Personal Profile', icon: User },
        { key: 'security', label: 'Security & 2FA', icon: Lock },
        { key: 'preferences', label: 'Theme & Preferences', icon: Sliders },
        { key: 'account', label: 'Account & Session', icon: AlertTriangle },
      ];
    }

    if (isBuyer) {
      return [
        { key: 'profile', label: 'Organization & Contact Profile', icon: Building2 },
        { key: 'security', label: 'Security & 2FA', icon: Lock },
        { key: 'preferences', label: 'Theme & Preferences', icon: Sliders },
        { key: 'verification', label: 'Verification', icon: FileCheck },
        { key: 'account', label: 'Account & Danger Zone', icon: AlertTriangle },
      ];
    }

    // Manufacturer
    return [
      { key: 'profile', label: 'Company & Contact Profile', icon: Building2 },
      { key: 'payment', label: 'Payment & QR Settings', icon: QrCode },
      { key: 'security', label: 'Security & 2FA', icon: Lock },
      { key: 'preferences', label: 'Theme & Preferences', icon: Sliders },
      { key: 'verification', label: 'Certificates & Verification', icon: FileCheck },
      { key: 'account', label: 'Account & Danger Zone', icon: AlertTriangle },
    ];
  };

  const tabs = getTabsForRole();

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>Profile & Settings | EcoExchange AI</title>
      </Helmet>

      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border ${
              toastType === 'error'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-100'
                : 'bg-slate-900 dark:bg-slate-800 border-emerald-500/40 text-white'
            }`}
          >
            <div className={`p-1 rounded-full ${toastType === 'error' ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'}`}>
              {toastType === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            </div>
            <span className="text-xs font-bold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header Banner */}
      <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
            <SettingsIcon className="w-3.5 h-3.5" />
            <span>Account & Security Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Profile & Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Manage authenticated credentials, company credentials, security parameters, preferences and account controls.
          </p>
        </div>
      </div>

      {/* Header Profile Card */}
      <ProfileCard
        company={company}
        onEdit={() => {
          setIsEditing(!isEditing);
          setActiveTab('profile');
        }}
        isEditing={isEditing}
        onImageChange={handleImageChange}
      />

      {/* Settings Navigation Tabs */}
      <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto custom-scrollbar gap-1">
        {tabs.map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-w-[140px] py-2.5 px-4 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md dark:bg-emerald-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Display Container */}
      <div className="space-y-8">
        {activeTab === 'profile' && (
          <CompanyInformation
            company={company}
            onSave={handleSaveProfile}
            onCancel={() => setIsEditing(false)}
          />
        )}

        {activeTab === 'payment' && (
          <ManufacturerPaymentSettings
            onNotify={(msg, type) => showToast(msg, type)}
          />
        )}

        {activeTab === 'security' && (
          <SecuritySettings onSave={(msg) => showToast(msg)} />
        )}

        {activeTab === 'preferences' && (
          <ThemePreferences onSave={(msg) => showToast(msg)} />
        )}

        {activeTab === 'verification' && (
          <BusinessVerification
            company={company}
            onUpload={(msg) => showToast(msg)}
          />
        )}

        {activeTab === 'account' && (
          <AccountSettings onSave={(msg) => showToast(msg)} />
        )}
      </div>
    </div>
  );
};

export default Settings;
