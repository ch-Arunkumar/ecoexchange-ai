import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Search, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { WasteTable } from '@/components/admin/WasteTable';
import { adminService } from '@/services/adminService';

export const WasteManagement = () => {
  const [wasteItems, setWasteItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const mapApiWaste = (item) => ({
    id: item.id,
    material: item.title || item.material_name || item.material || 'Industrial Waste Material',
    manufacturer: item.company_name || item.manufacturer_name || item.manufacturer || 'Manufacturer Company',
    quantity: item.quantity ? `${item.quantity} ${item.unit || 'Tons'}` : (item.quantityStr || '10 Tons'),
    status: item.status || 'Available',
    aiScore: item.ai_match_score ? (typeof item.ai_match_score === 'number' ? `${item.ai_match_score}%` : item.ai_match_score) : '94%',
    date: item.created_at
      ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : (item.date || 'Recent')
  });

  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getMaterials();
      const rawData = res.data || res || [];
      const mapped = Array.isArray(rawData) ? rawData.map(mapApiWaste) : [];
      setWasteItems(mapped);
    } catch (err) {
      console.error('Failed to fetch materials:', err);
      setError(typeof err === 'string' ? err : 'Failed to fetch waste listings from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleAction = async (action, item) => {
    try {
      if (action === 'approve') {
        await adminService.updateMaterialStatus(item.id, 'Available');
        showToast(`Activated material listing for ${item.material}`);
        await fetchMaterials();
      } else if (action === 'delete') {
        await adminService.updateMaterialStatus(item.id, 'Inactive');
        showToast(`Deactivated listing for ${item.material}`);
        await fetchMaterials();
      }
    } catch (err) {
      console.error(`Waste action ${action} failed:`, err);
      showToast(`Error: ${typeof err === 'string' ? err : 'Operation failed'}`);
    }
  };

  const handleBulkAction = async (action, selectedIds) => {
    try {
      setLoading(true);
      for (const id of selectedIds) {
        if (action === 'Approve') {
          await wasteService.updateStatus(id, 'Active');
        } else if (action === 'Delete') {
          await wasteService.deleteMaterial(id);
        }
      }
      showToast(`Bulk ${action.toLowerCase()} completed for ${selectedIds.length} listings`);
      await fetchMaterials();
    } catch (err) {
      console.error('Bulk waste action failed:', err);
      showToast('Bulk operation failed');
      await fetchMaterials();
    }
  };

  const filteredItems = wasteItems.filter(
    (item) =>
      (item.material || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.manufacturer || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full text-xs font-bold mb-2">
            <Package className="w-3.5 h-3.5" />
            <span>Materials & Deals Catalog Moderation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Materials & Deals Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Review material listings, verify lab purity certificates, check AI compatibility scores & moderate deals.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search material, manufacturer..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs font-medium"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchMaterials} className="ml-auto underline hover:text-rose-900">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-3 text-slate-500 font-bold text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading PostgreSQL Waste Directory...</span>
        </div>
      ) : (
        <WasteTable
          wasteItems={filteredItems}
          onAction={handleAction}
          onBulkAction={handleBulkAction}
        />
      )}
    </div>
  );
};

export default WasteManagement;
