import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Copy,
  CheckCircle,
  Sparkles,
  MapPin,
  Building2,
  Calendar,
  AlertCircle,
  X,
  Send,
  MessageSquare,
  ChevronRight,
  TrendingUp,
  Layers,
  Clock,
  DollarSign,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBuyerRequirements } from '@/context/BuyerRequirementsContext';
import { useAuth } from '@/context/AuthContext';
import { LocationPicker } from '@/components/common/LocationPicker';
import { GoogleMapPreview } from '@/components/common/GoogleMapPreview';



const CATEGORIES = [
  'All Categories',
  'Plastics',
  'Metals',
  'Construction & Demolition',
  'Paper & Cardboard',
  'Textiles & Fiber',
  'Electronics & e-Waste',
  'Organic & Wood',
  'Chemicals & Solvents'
];

const STATUSES = ['All Statuses', 'Open', 'Matched', 'In Progress', 'Completed', 'Cancelled'];

const UNITS = ['Tons', 'Kilograms', 'Pounds', 'Liters', 'Cubic Meters', 'Units/Pieces'];
const PRIORITIES = ['High', 'Medium', 'Low'];

export const MaterialRequirements = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    requirements,
    loading,
    error,
    addRequirement,
    updateRequirement,
    deleteRequirement,
    duplicateRequirement,
    markCompleted,
    refreshRequirements,
  } = useBuyerRequirements();

  const defaultBuyerLocation = user?.company?.address || user?.company?.city || user?.city || user?.preferred_location || '';

  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedStatus, setSelectedStatus] = useState('All Statuses');
  const [selectedLocation, setSelectedLocation] = useState('');

  // Modals State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);
  const [viewingReq, setViewingReq] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    materialName: '',
    category: 'Plastics',
    materialType: '',
    requiredQuantity: '',
    unit: 'Tons',
    budget: '',
    preferredQuality: 'Grade A',
    preferredLocation: defaultBuyerLocation,
    locationData: defaultBuyerLocation ? {
      address: defaultBuyerLocation,
      city: user?.company?.city || user?.city || '',
      state: user?.company?.state || '',
      country: 'India',
      lat: user?.company?.latitude ? Number(user.company.latitude) : null,
      lng: user?.company?.longitude ? Number(user.company.longitude) : null,
      confirmed: true,
    } : null,
    requiredBefore: '',
    description: '',
    additionalNotes: '',
    priority: 'Medium',
    status: 'Open'
  });


  const [formErrors, setFormErrors] = useState({});

  // Summary Metrics
  const summary = useMemo(() => {
    const total = requirements.length;
    const open = requirements.filter((r) => r.status === 'Open').length;
    const matched = requirements.filter((r) => r.status === 'Matched' || r.status === 'In Progress').length;
    const completed = requirements.filter((r) => r.status === 'Completed').length;
    return { total, open, matched, completed };
  }, [requirements]);

  // Filtered Requirements
  const filteredRequirements = useMemo(() => {
    return requirements.filter((req) => {
      const matchesSearch =
        req.materialName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.materialType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All Categories' || req.category === selectedCategory;

      const matchesStatus =
        selectedStatus === 'All Statuses' || req.status === selectedStatus;

      const matchesLocation =
        !selectedLocation ||
        req.preferredLocation.toLowerCase().includes(selectedLocation.toLowerCase());

      return matchesSearch && matchesCategory && matchesStatus && matchesLocation;
    });
  }, [requirements, searchTerm, selectedCategory, selectedStatus, selectedLocation]);

  // Handle Form Input Change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Validate Form
  const validateForm = () => {
    const errors = {};
    if (!formData.materialName.trim()) errors.materialName = 'Material Name is required';
    if (!formData.category) errors.category = 'Category is required';
    if (!formData.materialType.trim()) errors.materialType = 'Material Type is required';

    if (!formData.requiredQuantity || Number(formData.requiredQuantity) <= 0) {
      errors.requiredQuantity = 'Enter a valid quantity > 0';
    }
    if (!formData.unit) errors.unit = 'Unit is required';

    if (!formData.budget.trim()) {
      errors.budget = 'Budget is required';
    } else if (isNaN(Number(formData.budget.replace(/[^0-9.]/g, '')))) {
      errors.budget = 'Enter a valid numeric budget';
    }

    if (!formData.preferredLocation.trim()) errors.preferredLocation = 'Preferred location is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingReq(null);
    setFormData({
      materialName: '',
      category: 'Plastics',
      materialType: '',
      requiredQuantity: '',
      unit: 'Tons',
      budget: '',
      preferredQuality: 'Grade A',
      preferredLocation: 'Hyderabad, TS',
      requiredBefore: '',
      description: '',
      additionalNotes: '',
      priority: 'Medium',
      status: 'Open'
    });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (req) => {
    setEditingReq(req);
    setFormData({
      materialName: req.materialName || '',
      category: req.category || 'Plastics',
      materialType: req.materialType || '',
      requiredQuantity: req.requiredQuantity || '',
      unit: req.unit || 'Tons',
      budget: req.budget || '',
      preferredQuality: req.preferredQuality || 'Grade A',
      preferredLocation: req.preferredLocation || '',
      requiredBefore: req.requiredBefore || '',
      description: req.description || '',
      additionalNotes: req.additionalNotes || '',
      priority: req.priority || 'Medium',
      status: req.status || 'Open'
    });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    setApiError(null);

    // Formatting budget
    let formattedBudget = formData.budget;
    if (!formattedBudget.startsWith('₹') && !formattedBudget.startsWith('$')) {
      formattedBudget = `₹${Number(formData.budget.replace(/[^0-9.]/g, '')).toLocaleString()}`;
    }

    const payload = {
      ...formData,
      requiredQuantity: Number(formData.requiredQuantity),
      budget: formattedBudget
    };

    try {
      if (editingReq) {
        await updateRequirement(editingReq.id, payload);
      } else {
        await addRequirement(payload);
      }
      setIsCreateOpen(false);
    } catch (err) {
      setApiError(typeof err === 'string' ? err : 'Failed to save requirement to backend database');
    } finally {
      setSubmitting(false);
    }
  };


  // Status Badge Renderer
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Open':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
            Open
          </span>
        );
      case 'Matched':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Matched
          </span>
        );
      case 'In Progress':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            In Progress
          </span>
        );
      case 'Completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  const renderPriorityBadge = (priority) => {
    if (priority === 'High') {
      return <span className="text-[11px] font-extrabold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-900">High</span>;
    }
    if (priority === 'Medium') {
      return <span className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-900">Medium</span>;
    }
    return <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">Low</span>;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1">
            <FileText className="w-4 h-4" />
            <span>Buyer Procurement Management</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Material Requirements
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
            Manage the materials your company requires and leverage AI to match with verified manufacturers.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Requirement</span>
        </button>
      </div>

      {/* 2. Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Requirements</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.total}</h3>
            <p className="text-[11px] font-semibold text-slate-500 mt-1">All created requests</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Layers className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Open Requirements</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.open}</h3>
            <p className="text-[11px] font-semibold text-blue-500 mt-1">Awaiting AI match</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800/80 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Matched Requirements</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.matched}</h3>
            <p className="text-[11px] font-semibold text-emerald-500 mt-1">Manufacturer matched</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Requirements</p>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white mt-1">{summary.completed}</h3>
            <p className="text-[11px] font-semibold text-purple-500 mt-1">Successfully fulfilled</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/80 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
            <CheckCircle className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* 3. Search & Filters Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search by Name */}
          <div className="md:col-span-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search material name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Filter Category */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Status */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Location */}
          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter preferred location..."
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* 4. Requirements Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider">
                <th className="px-6 py-4">Req ID</th>
                <th className="px-6 py-4">Material Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Budget</th>
                <th className="px-6 py-4">Preferred Location</th>
                <th className="px-6 py-4">AI Score</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 text-emerald-600 animate-spin" />
                      <span>Loading requirements from database...</span>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-rose-500 font-semibold">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <AlertCircle className="w-8 h-8 text-rose-500" />
                      <span>{error}</span>
                      <button
                        onClick={refreshRequirements}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-all shadow-md cursor-pointer"
                      >
                        Retry Loading
                      </button>
                    </div>
                  </td>
                </tr>
              ) : filteredRequirements.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700 stroke-[1.5]" />
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {requirements.length === 0 ? 'No requirements yet' : 'No requirements match your current filters.'}
                      </p>
                      <p className="text-xs text-slate-400 max-w-sm">
                        {requirements.length === 0
                          ? 'Publish feedstock requirements to get AI-powered compatibility matches from verified industrial suppliers.'
                          : 'Try adjusting your search terms or category filter.'}
                      </p>
                      {requirements.length === 0 && (
                        <button
                          onClick={handleOpenCreate}
                          className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Create First Requirement</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRequirements.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{req.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900 dark:text-white">{req.materialName}</div>
                      <div className="text-[11px] text-slate-400">{req.materialType}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-md font-semibold text-slate-600 dark:text-slate-300">
                        {req.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold">
                      {req.requiredQuantity} {req.unit}
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                      {req.budget}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{req.preferredLocation}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {req.aiMatchScore ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 text-[11px]">
                          <Sparkles className="w-3 h-3" />
                          {req.aiMatchScore}%
                        </span>
                      ) : (
                        <span className="text-slate-400 font-semibold text-[11px]">Matching Pending</span>
                      )}
                      {req.consistencyWarning && (
                        <span
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800 mt-1"
                          title={req.consistencyWarning}
                        >
                          <AlertCircle className="w-3 h-3 text-amber-500" />
                          Review Required
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">{renderStatusBadge(req.status)}</td>
                    <td className="px-6 py-4 text-slate-400">{req.createdAt}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingReq(req)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                          title="View Requirement & AI Match Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(req)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 transition-colors"
                          title="Edit Requirement"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => duplicateRequirement(req.id)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                          title="Duplicate Requirement"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        {req.status !== 'Completed' && (
                          <button
                            onClick={() => markCompleted(req.id)}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950 text-emerald-600 transition-colors"
                            title="Mark Completed"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteConfirmId(req.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 transition-colors"
                          title="Delete Requirement"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. CREATE / EDIT REQUIREMENT DIALOG */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-2xl w-full p-6 sm:p-8 z-10 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">
                    {editingReq ? 'Edit Requirement' : 'Create Requirement'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Specify feedstock specifications to trigger AI manufacturer matching.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Material Name */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Material Name *
                    </label>
                    <input
                      type="text"
                      name="materialName"
                      value={formData.materialName}
                      onChange={handleInputChange}
                      placeholder="e.g. Recycled HDPE Granules"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                    {formErrors.materialName && (
                      <p className="text-rose-500 font-semibold text-[11px]">{formErrors.materialName}</p>
                    )}
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    >
                      {CATEGORIES.filter((c) => c !== 'All Categories').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Material Type */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">
                      Material Type / Polymer / Grade *
                    </label>
                    <input
                      type="text"
                      name="materialType"
                      value={formData.materialType}
                      onChange={handleInputChange}
                      placeholder="e.g. High-Density Polyethylene"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                    {formErrors.materialType && (
                      <p className="text-rose-500 font-semibold text-[11px]">{formErrors.materialType}</p>
                    )}
                  </div>

                  {/* Quantity & Unit */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Required Qty *</label>
                      <input
                        type="number"
                        name="requiredQuantity"
                        value={formData.requiredQuantity}
                        onChange={handleInputChange}
                        placeholder="25"
                        min="1"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                      {formErrors.requiredQuantity && (
                        <p className="text-rose-500 font-semibold text-[11px]">{formErrors.requiredQuantity}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Unit *</label>
                      <select
                        name="unit"
                        value={formData.unit}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      >
                        {UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Budget */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Budget ($) *</label>
                    <input
                      type="text"
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      placeholder="e.g. $18,500"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                    {formErrors.budget && (
                      <p className="text-rose-500 font-semibold text-[11px]">{formErrors.budget}</p>
                    )}
                  </div>

                </div>

                {/* Buyer Facility / Delivery Location Picker */}
                <div className="space-y-1.5 pt-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">
                    Buyer Facility / Delivery Location *
                  </label>
                  <LocationPicker
                    locationData={formData.locationData}
                    onChange={(loc) => {
                      setFormData((prev) => ({
                        ...prev,
                        preferredLocation: loc.address || loc.city || prev.preferredLocation,
                        locationData: loc,
                      }));
                      if (formErrors.preferredLocation) {
                        setFormErrors((prev) => ({ ...prev, preferredLocation: null }));
                      }
                    }}
                    onConfirm={(loc) => {
                      setFormData((prev) => ({
                        ...prev,
                        preferredLocation: loc.address || loc.city || prev.preferredLocation,
                        locationData: { ...loc, confirmed: true },
                      }));
                    }}
                  />
                  {formErrors.preferredLocation && (
                    <p className="text-rose-500 font-semibold text-[11px]">{formErrors.preferredLocation}</p>
                  )}
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Preferred Quality */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Preferred Quality</label>
                    <input
                      type="text"
                      name="preferredQuality"
                      value={formData.preferredQuality}
                      onChange={handleInputChange}
                      placeholder="Grade A / Industrial"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Required Before */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Required Before (Optional)</label>
                    <input
                      type="date"
                      name="requiredBefore"
                      value={formData.requiredBefore}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Priority */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Priority</label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Description</label>
                  <textarea
                    rows={2}
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe feedstock requirements, purity parameters, packaging preferences..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Additional Notes */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Additional Notes</label>
                  <textarea
                    rows={2}
                    name="additionalNotes"
                    value={formData.additionalNotes}
                    onChange={handleInputChange}
                    placeholder="Special logistics terms, lab test certificate requirements..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {apiError && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{apiError}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold shadow-md shadow-emerald-600/20 flex items-center gap-2"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{editingReq ? 'Update Requirement' : 'Save Requirement'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. VIEW REQUIREMENT & AI MATCH DETAILS DIALOG */}
      <AnimatePresence>
        {viewingReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingReq(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-3xl w-full p-6 sm:p-8 z-10 space-y-6 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-400">{viewingReq.id}</span>
                    {renderStatusBadge(viewingReq.status)}
                    {renderPriorityBadge(viewingReq.priority)}
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                    {viewingReq.materialName}
                  </h2>
                </div>
                <button
                  onClick={() => setViewingReq(null)}
                  className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Requirement Summary Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 font-bold block">Category</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{viewingReq.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Required Quantity</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{viewingReq.requiredQuantity} {viewingReq.unit}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Target Budget</span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{viewingReq.budget}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">Preferred Location</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{viewingReq.preferredLocation}</span>
                </div>
              </div>

              {/* Consistency Warning Alert */}
              {viewingReq.consistencyWarning && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center gap-3 text-xs text-amber-800 dark:text-amber-300">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <strong className="block font-bold">Material Information Notice</strong>
                    <span>{viewingReq.consistencyWarning}</span>
                  </div>
                </div>
              )}

              {/* AI Integration UI Section */}
              <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 p-6 rounded-3xl border border-teal-500/30 text-white space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/40 flex items-center justify-center font-bold">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black">AI Matching Engine Analysis</h4>
                      <p className="text-[11px] text-slate-300">Automated manufacturer feedstock verification</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-400">
                      {viewingReq.aiMatchScore ? `${viewingReq.aiMatchScore}%` : 'Matching Pending'}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-bold">Match Score</span>
                  </div>
                </div>

                {/* Recommendation Reason */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <h5 className="text-xs font-bold text-teal-300 uppercase tracking-wider">Recommendation Reason</h5>
                  <ul className="space-y-1 text-xs text-slate-200 font-medium">
                    {viewingReq.recommendationReason && viewingReq.recommendationReason.length > 0 ? (
                      viewingReq.recommendationReason.map((reason, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <span>{reason}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-slate-400">Evaluating manufacturer feedstock network for compatible listings...</li>
                    )}
                  </ul>
                </div>

                {/* Matched Manufacturers */}
                {viewingReq.matchedManufacturers && viewingReq.matchedManufacturers.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 space-y-3">
                    <h5 className="text-xs font-bold text-teal-300 uppercase tracking-wider">Matched Manufacturers</h5>
                    <div className="space-y-2">
                      {viewingReq.matchedManufacturers.map((m) => (
                        <div key={m.id} className="flex items-center justify-between bg-slate-800/80 p-3 rounded-2xl border border-slate-700 text-xs">
                          <div>
                            <span className="font-bold text-white block">{m.name}</span>
                            <span className="text-[11px] text-slate-400">{m.location} ({m.distance}) • Score: {m.score}%</span>
                          </div>
                          <button
                            onClick={() => {
                              setViewingReq(null);
                              navigate('/chat');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-[11px] flex items-center gap-1 transition-all"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Contact Manufacturer</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Descriptions & Additional Notes */}
              <div className="space-y-3 text-xs">
                {viewingReq.description && (
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">Description</h4>
                    <p className="text-slate-600 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      {viewingReq.description}
                    </p>
                  </div>
                )}
                {viewingReq.additionalNotes && (
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white mb-1">Additional Notes</h4>
                    <p className="text-slate-600 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      {viewingReq.additionalNotes}
                    </p>
                  </div>
                )}
              </div>

              {/* Spatial Route & Logistics Map Shower */}
              <div className="space-y-2">
                <GoogleMapPreview
                  origin={viewingReq.matchedManufacturers?.[0]?.location || viewingReq.city || null}
                  destination={viewingReq.preferredLocation || user?.company?.address || user?.company?.city || null}
                  buyerFacilityName={user?.company?.company_name || user?.companyName || null}
                  originCoords={
                    viewingReq.matchedManufacturers?.[0]?.latitude && viewingReq.matchedManufacturers?.[0]?.longitude
                      ? { lat: Number(viewingReq.matchedManufacturers[0].latitude), lng: Number(viewingReq.matchedManufacturers[0].longitude) }
                      : null
                  }
                  destinationCoords={
                    viewingReq.latitude && viewingReq.longitude
                      ? { lat: Number(viewingReq.latitude), lng: Number(viewingReq.longitude) }
                      : user?.company?.latitude && user?.company?.longitude
                      ? { lat: Number(user.company.latitude), lng: Number(user.company.longitude) }
                      : null
                  }
                  distanceText={viewingReq.distance || null}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">


                <button
                  onClick={() => setViewingReq(null)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const id = viewingReq.id;
                    setViewingReq(null);
                    handleOpenEdit(requirements.find((r) => r.id === id));
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                >
                  Edit Requirement
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirmId(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-2xl max-w-md w-full p-6 z-10 space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-600">
                <AlertCircle className="w-6 h-6" />
                <h3 className="text-lg font-black text-slate-900 dark:text-white">Delete Requirement?</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Are you sure you want to delete requirement <strong className="text-slate-900 dark:text-white">{deleteConfirmId}</strong>? This action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    const idToDelete = deleteConfirmId;
                    setDeleteConfirmId(null);
                    if (idToDelete) {
                      await deleteRequirement(idToDelete);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 cursor-pointer"
                >
                  Delete
                </button>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MaterialRequirements;
