import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Edit3, Trash2, Copy, Sparkles, PackageX, Plus, PauseCircle, PlayCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const statusStyles = {
  Matched: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  Analyzing: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  Pending: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  Paused: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  Expired: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
};

export const ListingsTable = ({ listings, onAction }) => {
  if (listings.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 border border-slate-200/80 dark:border-slate-800 shadow-xl flex flex-col items-center justify-center text-center min-h-[320px]">
        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-2xl flex items-center justify-center mb-4">
          <PackageX className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">No listings available</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
          No industrial waste listings match your search or filter criteria. Try adjusting your filters or create a new listing.
        </p>
        <NavLink
          to="/manufacturer/upload"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Upload New Waste</span>
        </NavLink>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4">Material</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Quantity</th>
              <th className="py-3.5 px-4">Location</th>
              <th className="py-3.5 px-4">AI Match</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Created Date</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200">
            {listings.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                <td className="py-4 px-4 font-bold text-slate-900 dark:text-white">{row.material}</td>
                <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-xs">{row.category}</td>
                <td className="py-4 px-4 font-semibold text-slate-800 dark:text-slate-200">{row.quantity}</td>
                <td className="py-4 px-4 text-slate-600 dark:text-slate-400 text-xs">{row.location}</td>
                <td className="py-4 px-4">
                  <span className="inline-flex items-center gap-1 font-bold text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-100 dark:border-emerald-900">
                    <Sparkles className="w-3 h-3" />
                    {row.aiScore}
                  </span>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyles[row.status]}`}>
                    {row.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-slate-500 dark:text-slate-400 text-xs">{row.createdDate}</td>
                <td className="py-4 px-4 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      onClick={() => onAction('TogglePause', row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors"
                      title={row.status === 'Paused' ? 'Resume' : 'Pause'}
                    >
                      {row.status === 'Paused' ? <PlayCircle className="w-4 h-4 text-emerald-500" /> : <PauseCircle className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => onAction('View', row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onAction('Edit', row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onAction('Duplicate', row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onAction('Delete', row)}
                      className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListingsTable;
