import React from 'react';
import { Search, Filter, RotateCcw, Sparkles } from 'lucide-react';

export const DealFilters = ({
  filters,
  onChangeFilter,
  onReset,
  materialOptions,
  companyOptions,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 rounded-3xl shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-500" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Deal Filters & Search
          </h3>
        </div>

        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* Search Query */}
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChangeFilter('search', e.target.value)}
            placeholder="Search by Invoice (e.g. INV-2026-100), Material, Deal ID, Buyer..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          />
        </div>


        {/* Status Filter */}
        <div>
          <select
            value={filters.status}
            onChange={(e) => onChangeFilter('status', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending Escrow">Pending Escrow</option>
            <option value="In Transit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Material Filter */}
        <div>
          <select
            value={filters.material}
            onChange={(e) => onChangeFilter('material', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
          >
            <option value="ALL">All Materials</option>
            {materialOptions.map((mat) => (
              <option key={mat} value={mat}>
                {mat}
              </option>
            ))}
          </select>
        </div>

        {/* Escrow Status Filter */}
        <div>
          <select
            value={filters.escrowStatus}
            onChange={(e) => onChangeFilter('escrowStatus', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
          >
            <option value="ALL">Escrow Status</option>
            <option value="Funded">Funded & Locked</option>
            <option value="Pending Deposit">Pending Deposit</option>
            <option value="Released">Released to Seller</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        {/* Min AI Match % */}
        <div>
          <select
            value={filters.minMatch}
            onChange={(e) => onChangeFilter('minMatch', e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
          >
            <option value="0">All Match Scores</option>
            <option value="90">&gt; 90% Match</option>
            <option value="80">&gt; 80% Match</option>
            <option value="70">&gt; 70% Match</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default DealFilters;
