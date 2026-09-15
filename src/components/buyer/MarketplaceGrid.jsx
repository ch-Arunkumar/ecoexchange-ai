import React from 'react';
import { MaterialCard } from '@/components/buyer/MaterialCard';

export const MarketplaceGrid = ({
  materials,
  onView,
  onRequest,
  favorites,
  onToggleFavorite,
}) => {
  if (materials.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200/80 dark:border-slate-800 text-center space-y-3 shadow-xl">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">No materials match your filters</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">Try resetting filters or adjusting search keywords.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
      {materials.map((mat) => (
        <MaterialCard
          key={mat.id}
          material={mat}
          onView={onView}
          onRequest={onRequest}
          onToggleFavorite={onToggleFavorite}
          isFavorite={favorites.includes(mat.id)}
        />
      ))}
    </div>
  );
};

export default MarketplaceGrid;
