import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, CheckCircle, XCircle, Trash2, ArrowUpDown, X, ShieldCheck, Edit, Ban } from 'lucide-react';

export const CompanyTable = ({ companies = [], onAction, onBulkAction }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Dialog States
  const [activeModal, setActiveModal] = useState(null); // 'view' | 'approve' | 'reject' | 'delete'
  const [activeCompany, setActiveCompany] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedCompanies.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedCompanies.map((c) => c.id));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedCompanies = [...companies].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedCompanies.length / itemsPerPage) || 1;
  const paginatedCompanies = sortedCompanies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openModal = (type, comp) => {
    setActiveModal(type);
    setActiveCompany(comp);
  };

  const closeModal = () => {
    setActiveModal(null);
    setActiveCompany(null);
    setRejectReason('');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden space-y-4 transition-colors">
      {/* BULK ACTIONS HEADER */}
      {selectedIds.length > 0 && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-between">
          <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
            {selectedIds.length} Companies Selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Approve', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Approve Verification
            </button>
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Reject', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Reject
            </button>
          </div>
        </div>
      )}

      {/* STICKY TABLE */}
      <div className="overflow-x-auto max-h-[500px] custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800/90 backdrop-blur-md text-slate-600 dark:text-slate-300 text-[11px] font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="py-3.5 px-4 w-10">
                <input
                  type="checkbox"
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedCompanies.length}
                  onChange={toggleSelectAll}
                  className="rounded accent-emerald-600 cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">
                  <span>Company Name</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('industry')}>
                <div className="flex items-center gap-1">
                  <span>Industry Sector</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1">
                  <span>Verification Status</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('location')}>
                <div className="flex items-center gap-1">
                  <span>Location</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4">Waste Volume</th>
              <th className="py-3.5 px-4">ESG Score</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            {paginatedCompanies.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400 font-bold">
                  No company records found.
                </td>
              </tr>
            ) : (
              paginatedCompanies.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() => toggleSelect(c.id)}
                      className="rounded accent-emerald-600 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">{c.name}</td>
                  <td className="py-3.5 px-4">{c.industry}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        c.status?.includes('Verified')
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      <ShieldCheck className="w-3 h-3" />
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{c.location}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">{c.wasteUploaded}</td>
                  <td className="py-3.5 px-4 font-black">{c.score}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openModal('view', c)}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal('approve', c)}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        title="Approve Verification"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal('reject', c)}
                        className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg"
                        title="Reject Verification"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal('delete', c)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Delete Company"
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
          Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, sortedCompanies.length)} of {sortedCompanies.length} Companies
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-slate-100 dark:bg-slate-800 disabled:opacity-40 rounded-lg font-bold"
          >
            Prev
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-slate-100 dark:bg-slate-800 disabled:opacity-40 rounded-lg font-bold"
          >
            Next
          </button>
        </div>
      </div>

      {/* VIEW MODAL */}
      <AnimatePresence>
        {activeModal === 'view' && activeCompany && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Company Audit Summary</h4>
                <button onClick={closeModal} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Company Name</span>
                  <span className="font-bold text-slate-900 dark:text-white text-sm">{activeCompany.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-bold">ESG Score</span>
                    <span className="font-extrabold text-emerald-600 text-sm">{activeCompany.score}</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <span className="text-[10px] text-slate-400 block font-bold">Waste Volume</span>
                    <span className="font-bold text-slate-900 dark:text-white">{activeCompany.wasteUploaded}</span>
                  </div>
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

      {/* APPROVE / REJECT MODALS */}
      <AnimatePresence>
        {(activeModal === 'approve' || activeModal === 'reject' || activeModal === 'delete') && activeCompany && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white capitalize">
                  {activeModal} Company Record
                </h4>
                <button onClick={closeModal} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Are you sure you want to <strong>{activeModal}</strong> <strong>"{activeCompany.name}"</strong>?
              </p>

              {activeModal === 'reject' && (
                <textarea
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Specify rejection reason (e.g. Missing SPCB Consent doc)..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl text-xs"
                />
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={closeModal} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onAction(activeModal, activeCompany, rejectReason);
                    closeModal();
                  }}
                  className={`px-5 py-2 text-white font-bold text-xs rounded-xl ${
                    activeModal === 'approve' ? 'bg-emerald-600' : 'bg-rose-600'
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

export default CompanyTable;
