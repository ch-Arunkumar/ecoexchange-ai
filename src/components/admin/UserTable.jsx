import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye,
  Edit,
  Trash2,
  Ban,
  CheckCircle2,
  ArrowUpDown,
  X,
  ShieldCheck,
  UserCheck,
  UserX,
  Plus,
} from 'lucide-react';

export const UserTable = ({
  users = [],
  onAction,
  onBulkAction,
  activeFilter,
  setActiveFilter,
}) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Modal States
  const [activeModal, setActiveModal] = useState(null); // 'view' | 'edit' | 'delete' | 'suspend' | 'activate'
  const [activeUser, setActiveUser] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  // Toggle selection
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedUsers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedUsers.map((u) => u.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage) || 1;
  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openModal = (type, user) => {
    setActiveModal(type);
    setActiveUser(user);
    if (type === 'edit' && user) {
      setEditFormData({ name: user.name, role: user.role, company: user.company, email: user.email, status: user.status });
    }
  };

  const closeModal = () => {
    setActiveModal(null);
    setActiveUser(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden space-y-4 transition-colors">
      {/* BULK ACTIONS & TAB CONTROLS HEADER */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-950/40">
        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Active', 'Suspended', 'Verified', 'Manufacturer', 'Buyer', 'Admin'].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter && setActiveFilter(f)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                activeFilter === f
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* BULK ACTION BUTTONS */}
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {selectedIds.length} Selected
            </span>
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Activate', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Activate
            </button>
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Suspend', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Suspend
            </button>
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Delete', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Delete
            </button>
          </div>
        )}
      </div>

      {/* STICKY HEADER TABLE CONTAINER */}
      <div className="overflow-x-auto max-h-[500px] custom-scrollbar">
        <table className="w-full text-left border-collapse">
          {/* STICKY HEADER */}
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800/90 backdrop-blur-md text-slate-600 dark:text-slate-300 text-[11px] font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="py-3.5 px-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedUsers.length}
                  onChange={toggleSelectAll}
                  className="rounded accent-emerald-600 cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">
                  <span>User Name</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('role')}>
                <div className="flex items-center gap-1">
                  <span>Role</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('company')}>
                <div className="flex items-center gap-1">
                  <span>Company</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4">Email</th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1">
                  <span>Status</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4">Created Date</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            {paginatedUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400 font-bold">
                  No users found.
                </td>
              </tr>
            ) : (
              paginatedUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(u.id)}
                      onChange={() => toggleSelect(u.id)}
                      className="rounded accent-emerald-600 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>{u.name}</span>
                    {u.isVerified && (
                      <span className="p-0.5 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400" title="Verified User">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        u.role === 'Manufacturer'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          : u.role === 'Admin' || u.role === 'Administrator'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{u.company}</td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-medium">{u.email}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        u.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 dark:text-slate-500">{u.date}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openModal('view', u)}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="View User Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onAction('Verify', u)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          u.isVerified
                            ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                            : 'text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        title={u.isVerified ? 'Toggle Verification (Currently Verified)' : 'Verify User'}
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal('edit', u)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit User"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal(u.status === 'Active' ? 'suspend' : 'activate', u)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          u.status === 'Active'
                            ? 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/60'
                            : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60'
                        }`}
                        title={u.status === 'Active' ? 'Suspend User' : 'Activate User'}
                      >
                        {u.status === 'Active' ? <Ban className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => openModal('delete', u)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 rounded-lg transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION BAR */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
        <span>
          Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, sortedUsers.length)} of {sortedUsers.length} Users
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-slate-100 dark:bg-slate-800 disabled:opacity-40 rounded-lg font-bold"
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-slate-100 dark:bg-slate-800 disabled:opacity-40 rounded-lg font-bold"
          >
            Next
          </button>
        </div>
      </div>

      {/* VIEW MODAL DIALOG */}
      <AnimatePresence>
        {activeModal === 'view' && activeUser && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">User Profile Details</h4>
                <button onClick={closeModal} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">User Name</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">{activeUser.name}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-bold">Role</span>
                    <span className="font-bold text-emerald-600">{activeUser.role}</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-bold">Status</span>
                    <span className="font-bold text-slate-900 dark:text-white">{activeUser.status}</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">Company</span>
                  <span className="font-bold text-slate-900 dark:text-white">{activeUser.company}</span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <span className="text-[10px] text-slate-400 block font-bold">Email Address</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{activeUser.email}</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={closeModal} className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT MODAL DIALOG */}
      <AnimatePresence>
        {activeModal === 'edit' && activeUser && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Edit User Record</h4>
                <button onClick={closeModal} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onAction('SaveEdit', { ...activeUser, ...editFormData });
                  closeModal();
                }}
                className="space-y-3 text-xs font-semibold"
              >
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">User Name</label>
                  <input
                    type="text"
                    value={editFormData.name || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Role</label>
                  <select
                    value={editFormData.role || 'Buyer'}
                    onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  >
                    <option value="Buyer">Buyer</option>
                    <option value="Manufacturer">Manufacturer</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Company</label>
                  <input
                    type="text"
                    value={editFormData.company || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, company: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={editFormData.email || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* SUSPEND / ACTIVATE / DELETE DIALOGS */}
      <AnimatePresence>
        {(activeModal === 'suspend' || activeModal === 'activate' || activeModal === 'delete') && activeUser && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white capitalize">
                  {activeModal} User
                </h4>
                <button onClick={closeModal} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Are you sure you want to <strong>{activeModal}</strong> user account <strong>"{activeUser.name}"</strong>?
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={closeModal} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onAction(activeModal === 'suspend' ? 'Suspend' : activeModal === 'activate' ? 'Activate' : 'Delete', activeUser);
                    closeModal();
                  }}
                  className={`px-5 py-2 text-white font-bold text-xs rounded-xl ${
                    activeModal === 'delete' ? 'bg-rose-600' : 'bg-amber-600'
                  }`}
                >
                  Confirm {activeModal}
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserTable;
