import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';

export const FilterSidebar = ({ filters, setFilters, onReset }) => {
  const handleChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Filter Materials</h3>
        </div>
        <button
          onClick={onReset}
          className="text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="space-y-4 text-xs font-semibold">
        {/* Category */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleChange('category', e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
          >
            <option value="All">All Categories</option>
            <option value="Ferrous Metals">Ferrous Metals</option>
            <option value="Combustion By-products">Combustion By-products</option>
            <option value="Non-Ferrous Metals">Non-Ferrous Metals</option>
            <option value="Polymers & Plastics">Polymers & Plastics</option>
            <option value="Recycled Glass">Recycled Glass</option>
          </select>
        </div>

        {/* Quality Grade */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Quality Grade
          </label>
          <select
            value={filters.quality}
            onChange={(e) => handleChange('quality', e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
          >
            <option value="All">All Grades</option>
            <option value="Grade A">Grade A (High Purity)</option>
            <option value="Grade B">Grade B (Standard)</option>
            <option value="Industrial Feedstock">Industrial Feedstock</option>
          </select>
        </div>

        {/* Minimum AI Match Score */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Minimum AI Match Score
          </label>
          <select
            value={filters.minScore}
            onChange={(e) => handleChange('minScore', e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
          >
            <option value="0">All Match Scores</option>
            <option value="90">90%+ Score</option>
            <option value="95">95%+ High Compatibility</option>
          </select>
        </div>

        {/* Max Distance */}
        <div>
          <label className="text-slate-700 dark:text-slate-300 uppercase tracking-wider text-[10px] font-extrabold mb-1.5 block">
            Max Distance Radius
          </label>
          <select
            value={filters.maxDistance}
            onChange={(e) => handleChange('maxDistance', e.target.value)}
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 transition-all font-semibold"
          >
            <option value="Any">Any Location</option>
            <option value="100">Within 100 km</option>
            <option value="300">Within 300 km</option>
            <option value="500">Within 500 km</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default FilterSidebar;
