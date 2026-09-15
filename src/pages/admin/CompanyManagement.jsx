import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Search, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { CompanyTable } from '@/components/admin/CompanyTable';
import { companyService } from '@/services/companyService';

export const CompanyManagement = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const mapApiCompany = (c) => ({
    id: c.id,
    name: c.company_name || c.name || 'Unnamed Company',
    industry: c.industry || 'General Industry',
    status: c.verification_status || c.status || 'Pending Verification',
    location: [c.city, c.state].filter(Boolean).join(', ') || c.location || 'Hyderabad',
    wasteUploaded: c.waste_uploaded || c.wasteUploaded || '0 Tons',
    score: c.esg_score || c.score || '85/100',
  });

  const fetchCompanies = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await companyService.getCompanies();
      const rawData = res.data || res || [];
      const mapped = Array.isArray(rawData) ? rawData.map(mapApiCompany) : [];
      setCompanies(mapped);
    } catch (err) {
      console.error('Failed to fetch companies:', err);
      setError(typeof err === 'string' ? err : 'Failed to fetch companies from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleAction = async (action, comp, reason) => {
    try {
      if (action === 'approve') {
        await companyService.verifyCompany(comp.id, 'Level 3 Verified');
        showToast(`Approved verification for ${comp.name}`);
        await fetchCompanies();
      } else if (action === 'reject') {
        await companyService.verifyCompany(comp.id, 'Verification Rejected');
        showToast(`Rejected verification for ${comp.name} (${reason || 'Missing docs'})`);
        await fetchCompanies();
      } else if (action === 'delete') {
        await companyService.deleteCompany(comp.id);
        showToast(`Deleted company record for ${comp.name}`);
        await fetchCompanies();
      }
    } catch (err) {
      console.error(`Company action ${action} failed:`, err);
      showToast(`Error: ${typeof err === 'string' ? err : 'Operation failed'}`);
    }
  };

  const handleBulkAction = async (action, selectedIds) => {
    try {
      setLoading(true);
      const statusToSet = action === 'Approve' ? 'Level 3 Verified' : 'Verification Rejected';
      for (const id of selectedIds) {
        await companyService.verifyCompany(id, statusToSet);
      }
      showToast(`Bulk ${action.toLowerCase()} completed for ${selectedIds.length} companies`);
      await fetchCompanies();
    } catch (err) {
      console.error('Bulk company action failed:', err);
      showToast('Bulk operation failed');
      await fetchCompanies();
    }
  };

  const filteredCompanies = companies.filter(
    (c) =>
      (c.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.industry || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.location || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-xs font-bold mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>Corporate Compliance & ESG Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Company Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Review GSTIN certificates, SPCB consents, approve or reject corporate verification applications.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, industry, location..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs font-medium"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchCompanies} className="ml-auto underline hover:text-rose-900">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-center gap-3 text-slate-500 font-bold text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading PostgreSQL Company Directory...</span>
        </div>
      ) : (
        <CompanyTable
          companies={filteredCompanies}
          onAction={handleAction}
          onBulkAction={handleBulkAction}
        />
      )}
    </div>
  );
};

export default CompanyManagement;
