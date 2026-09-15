import React from 'react';
import { MaterialCard } from '@/components/buyer/MaterialCard';
import { Sparkles, TrendingUp, Star, MapPin, Package } from 'lucide-react';

export const FeaturedMaterials = ({ materials = [], onView, onRequest, favorites = [], onToggleFavorite }) => {
  if (!materials || materials.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Featured Materials</h2>
          <span className="text-xs font-bold text-slate-400">Curated AI Recommendations</span>
        </div>
        <div className="p-8 text-center rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl">
          <Package className="w-10 h-10 mx-auto text-slate-400 mb-2" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No materials listed yet.</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Materials uploaded by manufacturers will appear here automatically.</p>
        </div>
      </div>
    );
  }

  const featured = [
    { title: 'Highest AI Match', icon: Sparkles, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60', item: materials[0] },
    { title: 'Recently Added', icon: TrendingUp, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60', item: materials[1] || materials[0] },
    { title: 'Most Popular', icon: Star, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60', item: materials[2] || materials[0] },
    { title: 'Nearest Material', icon: MapPin, color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60', item: materials[3] || materials[0] },
  ].filter((f) => Boolean(f.item));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Featured Materials</h2>
        <span className="text-xs font-bold text-slate-400">Curated AI Recommendations</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {featured.map((feat, idx) => {
          const IconComp = feat.icon;

          return (
            <div key={idx} className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-300 px-1">
                <div className={`p-1 rounded-md ${feat.color}`}>
                  <IconComp className="w-3.5 h-3.5" />
                </div>
                <span>{feat.title}</span>
              </div>

              <MaterialCard
                material={feat.item}
                onView={onView}
                onRequest={onRequest}
                onToggleFavorite={onToggleFavorite}
                isFavorite={favorites.includes(feat.item.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FeaturedMaterials;
