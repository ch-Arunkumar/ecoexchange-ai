import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Sparkles, X, ArrowLeft, RefreshCw, Loader2 } from 'lucide-react';
import SearchResultCard from '@/components/search/SearchResultCard';
import SearchCategory from '@/components/search/SearchCategory';
import { wasteService } from '@/services/wasteService';
import { companyService } from '@/services/companyService';

export const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const queryParam = searchParams.get('q') || '';
  const [query, setQuery] = useState(queryParam);
  const [activeCategory, setActiveCategory] = useState('all');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setQuery(queryParam);
  }, [queryParam]);

  useEffect(() => {
    fetchSearchResults();
  }, []);

  const fetchSearchResults = async () => {
    setLoading(true);
    try {
      const [materialsRes, companiesRes] = await Promise.allSettled([
        wasteService.getMaterials(),
        companyService.getCompanies(),
      ]);

      const rawMaterials = materialsRes.status === 'fulfilled' ? (materialsRes.value.data || materialsRes.value || []) : [];
      const rawCompanies = companiesRes.status === 'fulfilled' ? (companiesRes.value.data || companiesRes.value || []) : [];

      const formattedMaterials = (Array.isArray(rawMaterials) ? rawMaterials : []).map((m) => ({
        id: `mat_${m.id}`,
        title: m.title || m.name || 'Industrial Waste Material',
        type: 'material',
        category: 'Materials',
        description: `${m.quantity || 0} ${m.unit || 'Tons'} of ${m.quality_grade || 'Grade A'} ${m.category || 'material'} available at ${m.city || m.location || 'site'}.`,
        url: '/buyer/marketplace',
        badge: `${m.quantity || 0} ${m.unit || 'Tons'}`,
      }));

      const formattedCompanies = (Array.isArray(rawCompanies) ? rawCompanies : []).map((c) => ({
        id: `comp_${c.id}`,
        title: c.company_name || c.name || 'Enterprise Company',
        type: 'company',
        category: 'Companies',
        description: `${c.industry || 'Industrial Partner'} based in ${c.city || 'India'}, ${c.state || ''}. Verification: ${c.verification_status || 'Verified'}.`,
        url: `/company/${c.id}`,
        badge: c.verification_status || 'Verified',
      }));

      setResults([...formattedMaterials, ...formattedCompanies]);
    } catch (err) {
      console.warn('Failed to load search index from backend');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ q: query });
  };

  const filteredResults = results.filter((item) => {
    if (activeCategory !== 'all' && item.type !== activeCategory) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchDesc = item.description.toLowerCase().includes(q);
      const matchCat = item.category.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchCat;
    }
    return true;
  });

  return (
    <div className="space-y-8 pb-16">
      <Helmet>
        <title>Search Results for "{query}" | EcoExchange AI</title>
        <meta
          name="description"
          content={`Explore global search results for ${query} across materials, companies, deals, and reports.`}
        />
      </Helmet>

      {/* SEARCH HEADER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
              Global Platform Index
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Search Results {query && <span>for "{query}"</span>}
            </h1>
          </div>

          <button
            onClick={() => navigate('/manufacturer/dashboard')}
            className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-2xl">
          <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search materials, companies, deals, messages..."
            className="w-full pl-12 pr-24 py-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="absolute right-2 top-2 px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold text-xs hover:bg-emerald-700 shadow-xs"
          >
            Search
          </button>
        </form>

        {/* Filter Categories */}
        <SearchCategory
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />
      </div>

      {/* RESULTS LISTING */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Showing {filteredResults.length} Matched Items
          </span>
        </div>

        {filteredResults.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-12 text-center shadow-sm space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              No Results Found
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We couldn't find any matches for "{query}". Try checking for spelling errors or searching for broader terms like "Steel", "Deals", or "Company".
            </p>
            <button
              onClick={() => setQuery('')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear Search Query</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredResults.map((item) => (
              <SearchResultCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
