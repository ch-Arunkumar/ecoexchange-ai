import React from 'react';
import { Search, ArrowUpRight } from 'lucide-react';

export const SearchSuggestions = ({ query, suggestions = [], onSelect }) => {
  if (!query.trim() || suggestions.length === 0) return null;

  return (
    <div className="bg-slate-50/80 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800 space-y-1">
      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block px-2 mb-1">
        Suggested Queries
      </span>
      {suggestions.slice(0, 5).map((sug) => (
        <button
          key={sug}
          onClick={() => onSelect(sug)}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 transition-colors text-left"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>{sug}</span>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
      ))}
    </div>
  );
};

export default SearchSuggestions;
