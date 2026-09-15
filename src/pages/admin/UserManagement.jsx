import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Search, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { UserTable } from '@/components/admin/UserTable';
import { adminService } from '@/services/adminService';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const mapApiUser = (u) => ({
    id: u.id,
    name: u.full_name || u.name || 'User',
    role: u.role || 'Buyer',
    company: u.company_name || u.company || 'N/A',
    email: u.email || '',
    status: u.is_active === false || u.status === 'Suspended' ? 'Suspended' : 'Active',
    isVerified: !!u.is_verified,
    date: u.created_at
      ? new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : (u.date || 'Recent')
  });

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminService.getUsers(searchTerm);
      const rawUsers = response.data || response || [];
      const mapped = Array.isArray(rawUsers) ? rawUsers.map(mapApiUser) : [];
      setUsers(mapped);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError(typeof err === 'string' ? err : 'Failed to load user directory from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [searchTerm]);

  const handleAction = async (action, user) => {
    try {
      if (action === 'Suspend') {
        await adminService.updateUserStatus(user.id, false);
        showToast(`Suspended user account: ${user.name}`);
        await fetchUsers();
      } else if (action === 'Activate') {
        await adminService.updateUserStatus(user.id, true);
        showToast(`Activated user account: ${user.name}`);
        await fetchUsers();
      }
    } catch (err) {
      console.error(`Failed to execute ${action} on user:`, err);
      showToast(`Error: ${typeof err === 'string' ? err : 'Operation failed'}`);
    }
  };

  const handleBulkAction = async (action, selectedIds) => {
    try {
      setLoading(true);
      for (const id of selectedIds) {
        if (action === 'Activate') {
          await userService.updateUser(id, { is_active: true });
        } else if (action === 'Suspend') {
          await userService.updateUser(id, { is_active: false });
        } else if (action === 'Delete') {
          await userService.deactivateUser(id);
        }
      }
      showToast(`Bulk ${action.toLowerCase()} completed for ${selectedIds.length} users`);
      await fetchUsers();
    } catch (err) {
      console.error('Bulk action failed:', err);
      showToast('Bulk operation failed');
      await fetchUsers();
    }
  };

  // Filter & Search Logic
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (activeFilter === 'Active') return matchesSearch && u.status === 'Active';
    if (activeFilter === 'Suspended') return matchesSearch && u.status === 'Suspended';
    if (activeFilter === 'Verified') return matchesSearch && u.isVerified;
    if (activeFilter === 'Manufacturer') return matchesSearch && u.role === 'Manufacturer';
    if (activeFilter === 'Buyer') return matchesSearch && u.role === 'Buyer';
    if (activeFilter === 'Admin') return matchesSearch && (u.role === 'Admin' || u.role === 'Administrator');
    return matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-3"
          >
            <div className="p-1 rounded-full bg-emerald-500 text-slate-950">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-full text-xs font-bold mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Platform Users, Roles & Permissions Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            User Management & Roles
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Search, filter, sort, assign roles, inspect permissions, suspend or activate user accounts.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, company, email..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs font-medium"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchUsers} className="ml-auto underline hover:text-rose-900">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-3 text-slate-500 font-bold text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading PostgreSQL User Directory...</span>
        </div>
      ) : (
        <UserTable
          users={filteredUsers}
          onAction={handleAction}
          onBulkAction={handleBulkAction}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
        />
      )}
    </div>
  );
};

export default UserManagement;
