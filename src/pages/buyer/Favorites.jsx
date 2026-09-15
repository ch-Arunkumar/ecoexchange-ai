import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, CheckCircle2, Search, Heart, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MarketplaceGrid } from '@/components/buyer/MarketplaceGrid';
import { MaterialDetails } from '@/pages/buyer/MaterialDetails';
import { wasteService } from '@/services/wasteService';

export const Favorites = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    // Load stored favorites from localStorage if present
    try {
      const stored = localStorage.getItem('eco_favorites');
      if (stored) setFavorites(JSON.parse(stored));
    } catch (e) { /* ignore */ }

    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await wasteService.getMaterials();
      const rawData = res.data || res || [];
      setMaterials(Array.isArray(rawData) ? rawData : []);
    } catch (err) {
      console.warn('Failed to load materials for favorites page');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleToggleFavorite = (id) => {
    const updated = favorites.filter((item) => item !== id);
    setFavorites(updated);
    try {
      localStorage.setItem('eco_favorites', JSON.stringify(updated));
    } catch (e) { /* ignore */ }
    showToast('Removed from Favorites');
  };

  const savedMaterials = materials.filter(
    (mat) =>
      favorites.includes(mat.id) &&
      ((mat.title || mat.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (mat.category || '').toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-8">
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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 rounded-full text-xs font-bold mb-2">
            <Heart className="w-3.5 h-3.5 fill-current text-rose-500 dark:text-rose-400" />
            <span>Saved Material Watchlist</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Favorite Listings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Keep track of shortlisted waste materials and submit bids when procurement windows open.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved materials..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs font-medium transition-colors"
          />
        </div>
      </div>

      {/* Favorites Grid */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900/80 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 text-center flex items-center justify-center text-slate-400 dark:text-slate-500 gap-2 shadow-xs">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600 dark:text-emerald-400" />
          <span className="text-xs font-semibold">Loading saved materials...</span>
        </div>
      ) : savedMaterials.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/80 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 text-center space-y-4 shadow-xs backdrop-blur-md">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-100 dark:border-rose-800/50">
            <Heart className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">No favorite materials saved</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Browse the marketplace and click the heart icon on any material card to add it to your watchlist.
          </p>
          <button
            onClick={() => navigate('/buyer/marketplace')}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Go to Marketplace</span>
          </button>
        </div>
      ) : (

        <MarketplaceGrid
          materials={savedMaterials}
          onView={(mat) => setSelectedMaterial(mat)}
          onRequest={(mat) => {
            showToast(`Submitted request for ${mat.title || mat.name}`);
            navigate('/buyer/purchase-requests');
          }}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {/* Details Modal */}
      <MaterialDetails
        material={selectedMaterial}
        onClose={() => setSelectedMaterial(null)}
        onRequest={(mat) => {
          showToast(`Submitted request for ${mat?.title || mat?.name}`);
          setSelectedMaterial(null);
          navigate('/buyer/purchase-requests');
        }}
        onSave={handleToggleFavorite}
        isFavorite={selectedMaterial ? favorites.includes(selectedMaterial.id) : false}
      />
    </div>
  );
};

export default Favorites;
