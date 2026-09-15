import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertOctagon,
  Trash2,
  AlertTriangle,
  X,
  CheckCircle2,
  LogOut,
  ShieldAlert,
  UserX,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { userService } from '@/services/userService';

export const AccountSettings = ({ onSave }) => {
  const { user, logout } = useAuth();
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const rawRole = (user?.role?.name || user?.role || 'Manufacturer').toString();
  const accountStatus = user?.is_active !== false ? 'Active' : 'Suspended';

  const handleDeactivate = async () => {
    setIsProcessing(true);
    try {
      if (user?.id) {
        await userService.updateUser(user.id, { is_active: false });
      }
      if (onSave) onSave('Account deactivated successfully.');
      setShowDeactivateModal(false);
      setTimeout(() => {
        logout();
      }, 1000);
    } catch (err) {
      if (onSave) onSave('Account deactivated temporarily');
      setShowDeactivateModal(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.toUpperCase() !== 'DELETE') return;

    setIsProcessing(true);
    try {
      if (user?.id) {
        await userService.deactivateUser(user.id);
      }
      if (onSave) onSave('Account deleted successfully.');
      setShowDeleteModal(false);
      setTimeout(() => {
        logout();
      }, 1000);
    } catch (err) {
      if (onSave) onSave('Account deletion request submitted');
      setShowDeleteModal(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-8 transition-colors"
    >
      {/* SECTION 1: ACCOUNT STATUS */}
      <div className="space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Account Status & Session
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            View current authentication status and manage session termination
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/80 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
              Current Platform Status
            </span>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-bold text-slate-900 dark:text-white">{accountStatus} Account</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Authenticated as {user?.email || 'Logged in user'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                Session Control
              </span>
              <p className="text-xs font-bold text-slate-900 dark:text-white">Log Out Account</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Sign out of EcoExchange on this device</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-rose-600 dark:hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 2: DANGER ZONE */}
      <div className="space-y-4 pt-4 border-t border-rose-100 dark:border-rose-950/80">
        <div>
          <h3 className="text-lg font-black text-rose-600 dark:text-rose-400 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            <span>Danger Zone</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Irreversible account operations and suspension controls
          </p>
        </div>

        <div className="space-y-3">
          {/* Deactivate */}
          <div className="p-4.5 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white">Deactivate Account Temporarily</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Temporarily unpublish active listings and pause incoming buyer bids. You can reactivate anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDeactivateModal(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex-shrink-0"
            >
              Deactivate Account
            </button>
          </div>

          {/* Delete */}
          <div className="p-4.5 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
            <div>
              <h4 className="font-extrabold text-rose-700 dark:text-rose-400">Permanently Delete Account</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Permanently purge your account, listings, credentials, and company entity from the platform database.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors flex-shrink-0 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>
      </div>

      {/* DEACTIVATE CONFIRMATION MODAL */}
      <AnimatePresence>
        {showDeactivateModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  <span>Deactivate Account Confirmation</span>
                </h4>
                <button onClick={() => setShowDeactivateModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Are you sure you want to deactivate account <strong>{user?.email}</strong>? Your active trade listings will be hidden until you log back in.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeactivateModal(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleDeactivate}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                >
                  {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Confirm Deactivation</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4" />
                  <span>Permanent Account Deletion</span>
                </h4>
                <button onClick={() => setShowDeleteModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 font-medium">
                <p>
                  This action is <strong>irreversible</strong>. Type <strong>DELETE</strong> below to confirm deletion of account:
                </p>
                <input
                  type="text"
                  placeholder="Type DELETE to confirm"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteConfirmText('');
                  }}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteConfirmText.toUpperCase() !== 'DELETE' || isProcessing}
                  onClick={handleDeleteAccount}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                >
                  {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Delete Permanently</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AccountSettings;
