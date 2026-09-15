import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Edit, Trash2, CheckCircle2, XCircle, ArrowUpDown, X, Sparkles, Tag, Handshake } from 'lucide-react';

export const WasteTable = ({ wasteItems = [], onAction, onBulkAction }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortField, setSortField] = useState('material');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Dialog States
  const [activeModal, setActiveModal] = useState(null); // 'view' | 'edit' | 'approve' | 'delete'
  const [activeItem, setActiveItem] = useState(null);

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedItems.map((item) => item.id));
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

  const sortedItems = [...wasteItems].sort((a, b) => {
    let valA = a[sortField] || '';
    let valB = b[sortField] || '';
    if (typeof valA === 'string') valA = valA.toLowerCase();
    if (typeof valB === 'string') valB = valB.toLowerCase();

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sortedItems.length / itemsPerPage) || 1;
  const paginatedItems = sortedItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openModal = (type, item) => {
    setActiveModal(type);
    setActiveItem(item);
  };

  const closeModal = () => {
    setActiveModal(null);
    setActiveItem(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden space-y-4 transition-colors">
      {/* BULK ACTIONS HEADER */}
      {selectedIds.length > 0 && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-amber-50 dark:bg-amber-950/60 flex items-center justify-between">
          <span className="text-xs font-extrabold text-amber-800 dark:text-amber-300">
            {selectedIds.length} Waste Listings Selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Approve', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Approve Listings
            </button>
            <button
              onClick={() => {
                onBulkAction && onBulkAction('Delete', selectedIds);
                setSelectedIds([]);
              }}
              className="px-3 py-1 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-2xs"
            >
              Bulk Delete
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
                  checked={selectedIds.length > 0 && selectedIds.length === paginatedItems.length}
                  onChange={toggleSelectAll}
                  className="rounded accent-emerald-600 cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('material')}>
                <div className="flex items-center gap-1">
                  <span>Material Listing</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('manufacturer')}>
                <div className="flex items-center gap-1">
                  <span>Manufacturer Entity</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4">Lot Quantity</th>
              <th className="py-3.5 px-4 cursor-pointer hover:text-emerald-600" onClick={() => handleSort('status')}>
                <div className="flex items-center gap-1">
                  <span>Listing Status</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="py-3.5 px-4">AI Score</th>
              <th className="py-3.5 px-4">Date Uploaded</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            {paginatedItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400 font-bold">
                  No waste listings found.
                </td>
              </tr>
            ) : (
              paginatedItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                      className="rounded accent-emerald-600 cursor-pointer"
                    />
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span>{item.material}</span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{item.manufacturer}</td>
                  <td className="py-3.5 px-4 text-emerald-600 dark:text-emerald-400 font-black">{item.quantity}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        item.status === 'Active'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-2 py-0.5 rounded-md">
                      <Sparkles className="w-3 h-3" />
                      {item.aiScore}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 dark:text-slate-500">{item.date}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openModal('view', item)}
                        className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg"
                        title="View Material Listing"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal('approve', item)}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                        title="Approve Listing"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openModal('delete', item)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Delete Listing"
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
          Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, sortedItems.length)} of {sortedItems.length} Listings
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

      {/* VIEW / APPROVE / DELETE MODAL */}
      <AnimatePresence>
        {activeModal && activeItem && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white capitalize">
                  {activeModal} Material Listing
                </h4>
                <button onClick={closeModal} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2 text-xs">
                <h5 className="font-extrabold text-slate-900 dark:text-white text-sm">{activeItem.material}</h5>
                <p className="text-slate-500">Manufacturer: <strong className="text-slate-800 dark:text-slate-200">{activeItem.manufacturer}</strong></p>
                <p className="text-slate-500">Lot Quantity: <strong className="text-emerald-600">{activeItem.quantity}</strong></p>
                <p className="text-slate-500">AI Compatibility Rank: <strong className="text-purple-600">{activeItem.aiScore}</strong></p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={closeModal} className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl">
                  Close
                </button>
                {activeModal !== 'view' && (
                  <button
                    onClick={() => {
                      onAction(activeModal, activeItem);
                      closeModal();
                    }}
                    className={`px-5 py-2 text-white font-bold text-xs rounded-xl ${
                      activeModal === 'approve' ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                  >
                    Confirm {activeModal}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WasteTable;
