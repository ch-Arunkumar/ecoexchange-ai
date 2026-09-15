import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Sparkles, Search, ArrowRight, Heart, MapPin, Building, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BuyerStats } from '@/components/buyer/BuyerStats';
import { FeaturedMaterials } from '@/components/buyer/FeaturedMaterials';
import { wasteService } from '@/services/wasteService';
import { companyService } from '@/services/companyService';
import { useBuyerRequirements } from '@/context/BuyerRequirementsContext';

export const BuyerDashboard = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { requirements } = useBuyerRequirements();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [materialsRes, companiesRes] = await Promise.allSettled([
        wasteService.getMaterials(),
        companyService.getCompanies(),
      ]);

      if (materialsRes.status === 'fulfilled') {
        const rawMat = materialsRes.value.data || materialsRes.value || [];
        setMaterials(Array.isArray(rawMat) ? rawMat : []);
      }

      if (companiesRes.status === 'fulfilled') {
        const rawComp = companiesRes.value.data || companiesRes.value || [];
        // Only show actual manufacturer companies (filter out Buyer organizations)
        const manufacturerSuppliers = (Array.isArray(rawComp) ? rawComp : []).filter(
          (c) => !c.company_name?.includes("Buyer Organization") && !c.name?.includes("Buyer Organization")
        );
        setSuppliers(manufacturerSuppliers);
      }
    } catch (err) {
      console.warn('Failed to load buyer dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeReqs = requirements.filter((r) => r.status === 'Open' || r.status === 'Active').length;
  const matchedReqs = requirements.filter((r) => r.status === 'Matched' || r.status === 'Accepted').length;
  const fulfilledReqs = requirements.filter((r) => r.status === 'Completed').length;

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white p-8 sm:p-10 shadow-xl border border-slate-800"
      >
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/20 text-teal-300 border border-teal-400/30 rounded-full text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Buyer Procurement Intelligence</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Discover Recycled Materials & Secondary Feedstock
          </h1>

          <p className="text-sm text-slate-300 font-medium leading-relaxed">
            Sustainably source industrial waste from verified manufacturers powered by EcoExchange AI algorithms.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigate('/buyer/ai-recommendations')}
              className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>View AI Recommendations</span>
            </button>

            <button
              onClick={() => navigate('/buyer/marketplace')}
              className="px-6 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Browse Marketplace</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* 2. Buyer Summary Cards */}
      <BuyerStats />

      {/* 2.5 My Requirements Widget */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>My Requirements</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Track your active industrial feedstock procurement requirements
            </p>
          </div>
          <button
            onClick={() => navigate('/buyer/requirements')}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Manage All Requirements</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Requirements</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">{requirements.length}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-blue-500 uppercase tracking-wider block">Active Requirements</span>
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 block">{activeReqs}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-wider block">Matched Requirements</span>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">{matchedReqs}</span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-bold text-purple-500 uppercase tracking-wider block">Fulfilled Requirements</span>
            <span className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1 block">{fulfilledReqs}</span>
          </div>
        </div>
      </motion.div>

      {/* 3. Featured & Recommended Materials */}
      {loading ? (
        <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span className="text-xs font-semibold">Loading real waste materials...</span>
        </div>
      ) : (
        <FeaturedMaterials
          materials={materials}
          onView={(mat) => navigate('/buyer/marketplace')}
          onRequest={(mat) => navigate('/buyer/purchase-requests')}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {/* 4. Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => navigate('/buyer/marketplace')}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl transition-all cursor-pointer space-y-3 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Search className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Search Waste Catalog
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">Filter live material listings by location and quality.</p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => navigate('/buyer/favorites')}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl transition-all cursor-pointer space-y-3 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-900 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
              Saved Favorites
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">Review saved material listings and quick bid options.</p>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => navigate('/buyer/purchase-requests')}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl transition-all cursor-pointer space-y-3 group"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <ArrowRight className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              Purchase Requests
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">Track incoming bid status and seller acceptance.</p>
          </div>
        </motion.div>
      </div>

      {/* 5. Nearby Verified Suppliers Widget */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Verified Platform Suppliers</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verified industrial waste companies registered in the database</p>
          </div>
          <button onClick={() => navigate('/buyer/marketplace')} className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer">
            Explore All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {suppliers.length === 0 ? (
            <div className="col-span-3 text-center py-6 text-xs text-slate-400">
              No verified suppliers available yet.
            </div>
          ) : (
            suppliers.slice(0, 3).map((sup) => (
              <div key={sup.id} className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 flex items-center justify-center font-bold">
                    <Building className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {sup.verification_status || 'Verified'}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{sup.company_name || sup.name}</h4>
                  <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{sup.city || sup.location || 'India'}, {sup.state || ''}</span>
                  </div>
                </div>
                <div className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 p-2 rounded-xl">
                  Industry: {sup.industry || 'General Industry'}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;
