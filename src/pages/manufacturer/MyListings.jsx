import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckCircle2, Package, Download, Loader2, AlertCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { ListingStats } from '@/components/manufacturer/ListingStats';
import { ListingFilters } from '@/components/manufacturer/ListingFilters';
import { ListingsTable } from '@/components/manufacturer/ListingsTable';
import { ListingCard } from '@/components/manufacturer/ListingCard';
import { MaterialDetailsModal } from '@/components/manufacturer/MaterialDetailsModal';
import { EditMaterialModal } from '@/components/manufacturer/EditMaterialModal';
import { DeleteConfirmModal } from '@/components/manufacturer/DeleteConfirmModal';
import { wasteService } from '@/services/wasteService';

export const MyListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [materialFilter, setMaterialFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');
  const [toastMessage, setToastMessage] = useState(null);

  // Modal States
  const [selectedListing, setSelectedListing] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchListings();
  }, []);

  const mapApiListing = (item) => ({
    id: item.id,
    material: item.title || item.material || 'Industrial Waste',
    category: item.category || 'General Waste',
    quantity: `${item.quantity || 0} ${item.unit || 'Tons'}`,
    rawQuantity: parseFloat(item.quantity) || 0,
    location: item.city || item.location || 'Hyderabad',
    aiScore: item.ai_match_score || '95% Match',
    status: item.status || 'Active',
    createdDate: item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently',
    timestamp: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
    original: item,
  });

  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await wasteService.getMyListings();
      const rawData = res.data || res || [];
      const formatted = Array.isArray(rawData) ? rawData.map(mapApiListing) : [];
      setListings(formatted);
    } catch (err) {
      setError('Failed to fetch waste listings from database.');
    } finally {
      setLoading(false);
    }
  };

  const materialTypes = useMemo(() => {
    return Array.from(new Set(listings.map((d) => d.material)));
  }, [listings]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleAction = async (actionType, listing) => {
    setSelectedListing(listing);
    if (actionType === 'View') {
      setIsViewOpen(true);
    } else if (actionType === 'Edit') {
      setIsEditOpen(true);
    } else if (actionType === 'Delete') {
      setIsDeleteOpen(true);
    } else if (actionType === 'TogglePause') {
      const newStatus = listing.status === 'Paused' ? 'Active' : 'Paused';
      try {
        await wasteService.updateStatus(listing.id, newStatus);
        setListings((prev) =>
          prev.map((item) =>
            item.id === listing.id ? { ...item, status: newStatus } : item
          )
        );
        showToast(`Updated status to ${newStatus} for ${listing.material}`);
      } catch (err) {
        showToast(`Failed to update status for ${listing.material}`);
      }
    } else if (actionType === 'Duplicate') {
      try {
        const payload = {
          title: `${listing.material} (Copy)`,
          category: listing.category,
          quantity: listing.rawQuantity || 10,
          unit: 'Tons',
          qualityGrade: 'Grade A',
          price: 15000,
          city: listing.location,
        };
        await wasteService.createMaterial(payload);
        showToast(`Duplicated: ${listing.material}`);
        fetchListings();
      } catch (err) {
        showToast(`Failed to duplicate ${listing.material}`);
      }
    }
  };

  const handleSaveEdit = async (id, updatePayload) => {
    setActionLoading(true);
    try {
      await wasteService.updateMaterial(id, updatePayload);
      showToast('Material listing updated successfully');
      setIsEditOpen(false);
      fetchListings();
    } catch (err) {
      showToast(typeof err === 'string' ? err : 'Failed to update material');
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedListing) return;
    setActionLoading(true);
    try {
      await wasteService.deleteMaterial(selectedListing.id);
      setListings((prev) => prev.filter((item) => item.id !== selectedListing.id));
      showToast(`Deleted listing: ${selectedListing.material}`);
      setIsDeleteOpen(false);
    } catch (err) {
      showToast(`Failed to delete ${selectedListing.material}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkExport = () => {
    const headers = 'Material,Category,Quantity,Location,AIScore,Status\n';
    const rows = filteredListings.map((l) => `${l.material},${l.category},${l.quantity},${l.location},${l.aiScore},${l.status}\n`);
    const blob = new Blob([headers, ...rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `My_Waste_Listings_${Date.now()}.csv`;
    a.click();
    showToast('Exported Listings to CSV');
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setMaterialFilter('All');
    setSortBy('Newest');
  };

  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        const matchesSearch =
          item.material.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.location.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
        const matchesMaterial = materialFilter === 'All' || item.material === materialFilter;

        return matchesSearch && matchesStatus && matchesMaterial;
      })
      .sort((a, b) => {
        if (sortBy === 'Newest') return b.timestamp - a.timestamp;
        if (sortBy === 'Oldest') return a.timestamp - b.timestamp;
        if (sortBy === 'Quantity') return b.rawQuantity - a.rawQuantity;
        if (sortBy === 'Status') return a.status.localeCompare(b.status);
        return 0;
      });
  }, [listings, searchTerm, statusFilter, materialFilter, sortBy]);

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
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

      {/* View Details Modal */}
      <MaterialDetailsModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        material={selectedListing}
      />

      {/* Edit Material Modal */}
      <EditMaterialModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        material={selectedListing}
        onSave={handleSaveEdit}
        loading={actionLoading}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        materialName={selectedListing?.material}
        loading={actionLoading}
      />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
            <Package className="w-3.5 h-3.5" />
            <span>Waste Inventory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            My Waste Listings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor and manage all industrial waste uploaded to EcoExchange AI.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleBulkExport}
            className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-2xl transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <NavLink
            to="/manufacturer/upload"
            className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-md shadow-emerald-600/20 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Waste</span>
          </NavLink>
        </div>
      </div>

      {/* Summary Cards */}
      <ListingStats listings={listings} />

      {/* Filter Bar */}
      <ListingFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        materialFilter={materialFilter}
        setMaterialFilter={setMaterialFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onReset={handleResetFilters}
        materialTypes={materialTypes}
      />

      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col items-center justify-center min-h-[300px]">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Loading listings from database...</p>
        </div>
      ) : error ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-red-200/80 dark:border-red-900/60 shadow-xl flex flex-col items-center justify-center min-h-[300px]">
          <AlertCircle className="w-8 h-8 text-red-500 mb-3" />
          <p className="text-sm font-bold text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchListings}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold rounded-xl"
          >
            Retry Fetch
          </button>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table View */}
          <div className="hidden md:block">
            <ListingsTable listings={filteredListings} onAction={handleAction} />
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredListings.length === 0 ? (
              <ListingsTable listings={[]} onAction={handleAction} />
            ) : (
              filteredListings.map((item) => (
                <ListingCard key={item.id} listing={item} onAction={handleAction} />
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default MyListings;

