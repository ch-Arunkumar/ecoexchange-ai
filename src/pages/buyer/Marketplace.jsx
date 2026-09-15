import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MarketplaceGrid } from '@/components/buyer/MarketplaceGrid';
import { FilterSidebar } from '@/components/buyer/FilterSidebar';
import { MaterialDetails } from '@/pages/buyer/MaterialDetails';
import { RequestMaterialModal } from '@/components/buyer/RequestMaterialModal';
import { wasteService } from '@/services/wasteService';

export const Marketplace = () => {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState([1, 4]);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [requestModalMaterial, setRequestModalMaterial] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const [filters, setFilters] = useState({
    category: 'All',
    quality: 'All',
    minScore: '0',
    maxDistance: 'Any',
  });

  useEffect(() => {
    fetchMaterials();
  }, []);

  const categoryScrapDefaults = {
    'Ferrous Metals': 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800',
    'Non-Ferrous Metals': 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=800',
    'Polymers & Synthetics': 'https://images.unsplash.com/photo-1605600659873-d808a13e4d2a?auto=format&fit=crop&q=80&w=800',
    'Industrial Glass': 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=800',
    'Combustion By-products': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800',
    'Chemical Sludge': 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800',
    'Other Industrial Waste': 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=800',
  };

  const mapApiMaterial = (item) => {
    const rawImages = Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : (item.image_url ? [item.image_url] : (item.image ? [item.image] : []));

    const categoryFallback = categoryScrapDefaults[item.category] || categoryScrapDefaults['Ferrous Metals'];
    const resolvedImage = item.image_url || item.image || rawImages[0] || categoryFallback;

    const lat = item.latitude !== undefined && item.latitude !== null ? Number(item.latitude) : null;
    const lng = item.longitude !== undefined && item.longitude !== null ? Number(item.longitude) : null;
    const locName = item.location_address || item.city || item.location || 'Location not specified';

    return {
      id: item.id,
      name: item.title || item.name || 'Industrial Material',
      category: item.category || 'General Waste',
      quantity: `${item.quantity || 0} ${item.unit || 'Tons'}`,
      rawQuantity: parseFloat(item.quantity) || 0,
      quality: item.quality_grade || item.quality || 'Grade A',
      price: item.price ? (typeof item.price === 'number' ? `₹${item.price.toLocaleString()}` : item.price) : 'Contact for Price',
      location: locName,
      locationAddress: locName,
      city: item.city || null,
      latitude: lat,
      longitude: lng,
      distance: item.distance || '24 km',
      distanceNum: item.distanceNum || 24,
      manufacturer: item.company_name || item.company?.company_name || 'Verified Manufacturer',
      aiMatchScore: item.ai_match_score ? `${item.ai_match_score}%` : null,
      rawScore: parseInt(item.ai_match_score) || 0,
      carbonSavings: item.carbon_saving ? `${item.carbon_saving} Tons` : '0 Tons',
      image: resolvedImage,
      images: rawImages.length > 0 ? rawImages : [resolvedImage],
      description: item.description || 'High-quality industrial waste material inspected for secondary production reuse.',
      original: item,
    };
  };



  const fetchMaterials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await wasteService.getMaterials();
      const rawData = res.data || res || [];
      const formatted = Array.isArray(rawData) ? rawData.map(mapApiMaterial) : [];
      setMaterials(formatted);
    } catch (err) {
      setError('Failed to load marketplace materials from database.');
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
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast('Saved to your Favorites');
  };

  const handleResetFilters = () => {
    setFilters({
      category: 'All',
      quality: 'All',
      minScore: '0',
      maxDistance: 'Any',
    });
    setSearchTerm('');
  };

  const filteredMaterials = useMemo(() => {
    return materials.filter((mat) => {
      const matchesSearch =
        mat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mat.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mat.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mat.location.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCat = filters.category === 'All' || mat.category === filters.category;
      const matchesQuality = filters.quality === 'All' || mat.quality === filters.quality;
      const matchesScore = mat.rawScore >= parseInt(filters.minScore, 10);
      const matchesDist =
        filters.maxDistance === 'Any' || mat.distanceNum <= parseInt(filters.maxDistance, 10);

      return matchesSearch && matchesCat && matchesQuality && matchesScore && matchesDist;
    });
  }, [materials, searchTerm, filters]);

  return (
    <div className="space-y-8 pb-12">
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

      {/* Page Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Industrial Secondary Market</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Material Marketplace
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Browse verified industrial waste listings, compare quality specs, and issue purchase requests.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Filter Sidebar */}
        <div className="lg:col-span-3 space-y-6 sticky top-24">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search materials, manufacturer..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs font-medium"
            />
          </div>

          <FilterSidebar
            filters={filters}
            setFilters={setFilters}
            onReset={handleResetFilters}
          />
        </div>

        {/* Marketplace Items Grid */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3 shadow-xl flex flex-col items-center justify-center min-h-[300px]">
              <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Fetching materials from database...</p>
            </div>
          ) : error ? (
            <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-red-200/80 dark:border-red-900/60 text-center space-y-3 shadow-xl flex flex-col items-center justify-center min-h-[300px]">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <p className="text-sm font-bold text-red-600 dark:text-red-400">{error}</p>
              <button
                onClick={fetchMaterials}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold rounded-xl"
              >
                Retry Fetch
              </button>
            </div>
          ) : (
            <MarketplaceGrid
              materials={filteredMaterials}
              onView={(mat) => setSelectedMaterial(mat)}
              onRequest={(mat) => setRequestModalMaterial(mat)}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
        </div>
      </div>

      {/* Material Details Modal */}
      <MaterialDetails
        material={selectedMaterial}
        onClose={() => setSelectedMaterial(null)}
        onRequest={(mat) => {
          setSelectedMaterial(null);
          setRequestModalMaterial(mat);
        }}
        onSave={handleToggleFavorite}
        isFavorite={selectedMaterial ? favorites.includes(selectedMaterial.id) : false}
      />

      {/* Request Modal */}
      <RequestMaterialModal
        material={requestModalMaterial}
        onClose={() => setRequestModalMaterial(null)}
        onSuccess={(mat) => {
          showToast(`Submitted request for ${mat.name}`);
          navigate('/buyer/purchase-requests');
        }}
      />
    </div>
  );
};

export default Marketplace;

