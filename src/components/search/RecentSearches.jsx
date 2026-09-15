import React from 'react';
import { History, X } from 'lucide-react';

export const RecentSearches = ({ searches = [], onSelect, onClear }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
          <History className="w-3.5 h-3.5 text-emerald-500" />
          Recent Searches
        </span>
        {searches.length > 0 && onClear && (
          <button
            onClick={onClear}
            className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            Clear History
          </button>
        )}
      </div>

      {searches.length === 0 ? (
        <p className="text-xs text-slate-400 dark:text-slate-500 italic py-1 px-0.5">
          No recent searches
        </p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {searches.map((term) => (
            <button
              key={term}
              onClick={() => onSelect(term)}
              className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-400 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-all border border-slate-200/60 dark:border-slate-700/60 flex items-center gap-1.5"
            >
              <span>{term}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentSearches;
