import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, User, LogOut, SlidersHorizontal } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export const UserProfileDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const fullName = user?.fullName || user?.full_name || 'Enterprise User';
  const email = user?.email || 'user@company.com';
  const role = user?.role || 'Manufacturer';
  const companyName = user?.companyName || user?.company_name || 'EcoExchange Enterprise';
  const avatarInitials = (fullName[0] || 'E').toUpperCase();

  const userRole = (role || '').toLowerCase();
  const settingsPath = userRole === 'buyer' ? '/buyer/settings' : userRole === 'administrator' || userRole === 'admin' ? '/admin/settings' : '/manufacturer/settings';
  const preferencesPath = userRole === 'buyer' ? '/buyer/preferences' : userRole === 'administrator' || userRole === 'admin' ? '/admin/preferences' : '/manufacturer/preferences';

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
    window.location.href = '/login';
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:outline-none"
      >
        {/* User Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-xs overflow-hidden">
          {user?.profile_image || user?.profileImage ? (
            <img
              src={user.profile_image || user.profileImage}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            avatarInitials
          )}
        </div>

        {/* User Name & Role Badge */}
        <div className="hidden sm:flex flex-col text-left">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[120px]">
              {fullName}
            </span>
            <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold rounded-md border border-emerald-200 dark:border-emerald-800">
              {role}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
            {companyName}
          </span>
        </div>

        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xl z-50 p-2 space-y-1"
            >
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {fullName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {email}
                </div>
              </div>

              <Link
                to={settingsPath}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>Profile Settings</span>
              </Link>

              <Link
                to={preferencesPath}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                <span>Account Preferences</span>
              </Link>

              <div className="pt-1 border-t border-slate-100 dark:border-slate-800 mt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfileDropdown;
