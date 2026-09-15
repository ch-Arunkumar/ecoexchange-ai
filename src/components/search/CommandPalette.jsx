import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Command,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
  Upload,
  Handshake,
  LayoutDashboard,
  ShoppingBag,
  BarChart3,
  MessageSquare,
  Bell,
  Settings,
  Sparkles,
  Users,
  Building2,
  Package,
  FileText,
  ShieldCheck,
  ShieldAlert,
  ClipboardList,
} from 'lucide-react';
import SearchOverlay from './SearchOverlay';
import SearchCategory from './SearchCategory';
import RecentSearches from './RecentSearches';
import SearchResultCard from './SearchResultCard';
import SearchSuggestions from './SearchSuggestions';

import { useAuth } from '@/context/AuthContext';
import { wasteService } from '@/services/wasteService';
import { companyService } from '@/services/companyService';
import { dealService } from '@/services/dealService';
import { buyerRequestService } from '@/services/buyerRequestService';
import { userService } from '@/services/userService';

export const CommandPalette = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const rawRole = (user?.role?.name || user?.role || '').toString().toLowerCase().trim();
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const isBuyer = rawRole === 'buyer';
  const isManufacturer = !isAdmin && !isBuyer;

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load user-scoped search history when user changes or modal opens
  useEffect(() => {
    if (user?.id) {
      try {
        const key = `eco_recent_searches_${user.id}`;
        const saved = localStorage.getItem(key);
        setRecentSearches(saved ? JSON.parse(saved) : []);
      } catch (e) {
        setRecentSearches([]);
      }
    } else {
      setRecentSearches([]);
    }
  }, [user?.id, isOpen]);

  // Role-Specific Categories
  const categories = useMemo(() => {
    if (isAdmin) {
      return [
        { id: 'all', label: 'All Results' },
        { id: 'user', label: 'Users' },
        { id: 'company', label: 'Companies' },
        { id: 'deal', label: 'Deals' },
        { id: 'material', label: 'Waste' },
        { id: 'message', label: 'Messages' },
        { id: 'audit', label: 'Audit Logs' },
        { id: 'report', label: 'Reports & ESG' },
        { id: 'navigation', label: 'Navigation' },
      ];
    }
    if (isBuyer) {
      return [
        { id: 'all', label: 'All Results' },
        { id: 'material', label: 'Materials' },
        { id: 'company', label: 'Companies' },
        { id: 'deal', label: 'Deals' },
        { id: 'message', label: 'Messages' },
        { id: 'purchase_request', label: 'Purchase Requests' },
        { id: 'notification', label: 'Notifications' },
        { id: 'navigation', label: 'Navigation' },
      ];
    }
    // Manufacturer
    return [
      { id: 'all', label: 'All Results' },
      { id: 'material', label: 'Materials' },
      { id: 'company', label: 'Companies' },
      { id: 'deal', label: 'Deals & Escrow' },
      { id: 'message', label: 'Messages' },
      { id: 'report', label: 'Reports & ESG' },
      { id: 'navigation', label: 'Navigation' },
    ];
  }, [isAdmin, isBuyer]);

  // Role-Specific Quick Actions
  const quickActions = useMemo(() => {
    if (isAdmin) {
      return [
        { label: 'User Management', icon: Users, url: '/admin/users', color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/80 dark:text-violet-400' },
        { label: 'Company Management', icon: Building2, url: '/admin/companies', color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400' },
        { label: 'Waste Management', icon: Package, url: '/admin/waste', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400' },
        { label: 'Deals Desk', icon: Handshake, url: '/admin/deals', color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/80 dark:text-purple-400' },
        { label: 'AI Monitoring', icon: Sparkles, url: '/admin/ai-monitoring', color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400' },
        { label: 'Audit Logs', icon: ShieldAlert, url: '/admin/reports', color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400' },
        { label: 'Reports', icon: FileText, url: '/admin/reports', color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400' },
        { label: 'Settings', icon: Settings, url: '/admin/settings', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
      ];
    }

    if (isBuyer) {
      return [
        { label: 'Browse Materials', icon: ShoppingBag, url: '/buyer/marketplace', color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/80 dark:text-teal-400' },
        { label: 'Create Material Requirement', icon: FileText, url: '/buyer/requirements', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400' },
        { label: 'Dashboard', icon: LayoutDashboard, url: '/buyer/dashboard', color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400' },
        { label: 'AI Recommendations', icon: Sparkles, url: '/buyer/ai-recommendations', color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/80 dark:text-amber-400' },
        { label: 'Purchase Requests', icon: ClipboardList, url: '/buyer/purchase-requests', color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/80 dark:text-purple-400' },
        { label: 'Messages', icon: MessageSquare, url: '/buyer/messages', color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/80 dark:text-cyan-400' },
        { label: 'Notifications', icon: Bell, url: '/notifications', color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400' },
        { label: 'Settings', icon: Settings, url: '/buyer/settings', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
      ];
    }

    // Manufacturer
    return [
      { label: 'Upload Waste', icon: Upload, url: '/manufacturer/upload', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-400' },
      { label: 'Create Deal', icon: Handshake, url: '/manufacturer/deals', color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/80 dark:text-purple-400' },
      { label: 'Dashboard', icon: LayoutDashboard, url: '/manufacturer/dashboard', color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400' },
      { label: 'Marketplace', icon: ShoppingBag, url: '/buyer/marketplace', color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/80 dark:text-teal-400' },
      { label: 'Analytics', icon: BarChart3, url: '/manufacturer/analytics', color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400' },
      { label: 'Messages', icon: MessageSquare, url: '/manufacturer/messages', color: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/80 dark:text-cyan-400' },
      { label: 'Notifications', icon: Bell, url: '/notifications', color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400' },
      { label: 'Settings', icon: Settings, url: '/manufacturer/settings', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
    ];
  }, [isAdmin, isBuyer]);

  // Load live data strictly scoped by authenticated role
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      setActiveCategory('all');
      fetchRoleScopedData();
    }
  }, [isOpen, user?.id, rawRole]);

  const fetchRoleScopedData = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        // ADMIN DATA: Users, Companies, Waste, Deals, Audit, Reports, Navigation
        const [usersRes, compsRes, wasteRes, dealsRes] = await Promise.allSettled([
          userService.getUsers(),
          companyService.getCompanies(),
          wasteService.getMaterials(),
          dealService.getAllDeals(),
        ]);

        const rawUsers = usersRes.status === 'fulfilled' ? (usersRes.value.data || usersRes.value || []) : [];
        const rawComps = compsRes.status === 'fulfilled' ? (compsRes.value.data || compsRes.value || []) : [];
        const rawWaste = wasteRes.status === 'fulfilled' ? (wasteRes.value.data || wasteRes.value || []) : [];
        const rawDeals = dealsRes.status === 'fulfilled' ? (dealsRes.value.data || dealsRes.value || []) : [];

        const adminResults = [
          // Navigation Pages
          { id: 'nav_users', title: 'User Management', type: 'navigation', category: 'Navigation', description: 'Inspect platform administrators, manufacturers, and buyers directory', url: '/admin/users', badge: 'Admin Portal' },
          { id: 'nav_companies', title: 'Company Management', type: 'navigation', category: 'Navigation', description: 'Manage corporate verification, business licenses, and enterprise profiles', url: '/admin/companies', badge: 'Governance' },
          { id: 'nav_waste', title: 'Waste Management Catalog', type: 'navigation', category: 'Navigation', description: 'Platform-wide oversight of listed industrial waste streams', url: '/admin/waste', badge: 'Catalogs' },
          { id: 'nav_deals', title: 'Deals & Escrow Desk', type: 'navigation', category: 'Navigation', description: 'Monitor circular contracts, milestone disbursements, and dispute mediation', url: '/admin/deals', badge: 'Trading' },
          { id: 'nav_ai', title: 'AI Matching & Simulation Monitoring', type: 'navigation', category: 'Navigation', description: 'Inspect Neural Engine similarity benchmarks and Graph Explorer topology', url: '/admin/ai-monitoring', badge: 'AI Engine' },
          { id: 'nav_audit', title: 'Audit Logs & Governance Activity', type: 'audit', category: 'Audit Logs', description: 'Real-time database mutations, authentication logs, and compliance ledger', url: '/admin/reports', badge: 'Audit' },
          { id: 'nav_reports', title: 'Platform ESG Sustainability Reports', type: 'report', category: 'Reports & ESG', description: 'System-wide carbon offset analytics, circular reuse tonnages & audits', url: '/admin/reports', badge: 'ESG Report' },

          // Live Users
          ...(Array.isArray(rawUsers) ? rawUsers : []).map((u) => ({
            id: `usr_${u.id}`,
            title: u.full_name || u.fullName || u.email || 'Platform User',
            type: 'user',
            category: 'Users',
            description: `${u.role || 'User'} • ${u.email || ''} • ${u.company_name || 'Enterprise'}`,
            url: '/admin/users',
            badge: u.role || 'User',
          })),

          // Live Companies
          ...(Array.isArray(rawComps) ? rawComps : []).map((c) => ({
            id: `comp_${c.id}`,
            title: c.company_name || 'Registered Organization',
            type: 'company',
            category: 'Companies',
            description: `${c.industry || 'Industry'} • ${c.city || 'India'} • ${c.verification_status || 'Verified'}`,
            url: '/admin/companies',
            badge: c.verification_status || 'Verified',
          })),

          // Platform Waste Catalog
          ...(Array.isArray(rawWaste) ? rawWaste : []).map((m) => ({
            id: `mat_${m.id}`,
            title: m.title || m.name || 'Industrial Waste Material',
            type: 'material',
            category: 'Waste',
            description: `${m.quantity || 0} ${m.unit || 'Tons'} • ${m.category || 'General'} • Grade: ${m.quality_grade || 'Grade A'}`,
            url: '/admin/waste',
            badge: `${m.quantity || 0} ${m.unit || 'Tons'}`,
          })),

          // Platform Deals
          ...(Array.isArray(rawDeals) ? rawDeals : []).map((d) => ({
            id: `deal_${d.id}`,
            title: d.title || `Deal #${d.deal_code || d.id}`,
            type: 'deal',
            category: 'Deals',
            description: `${d.status || 'Active'} • Amount: ${d.currency || '₹'}${Number(d.total_price || d.amount || 0).toLocaleString()} • Escrow secured`,
            url: '/admin/deals',
            badge: d.status || 'Active',
          })),
        ];

        setResults(adminResults);
      } else if (isBuyer) {
        // BUYER DATA: Available materials, AI recommendations, requirements, purchase requests, deals, messages, navigation
        const [wasteRes, compsRes, reqsRes, dealsRes] = await Promise.allSettled([
          wasteService.getMaterials(),
          companyService.getCompanies(),
          buyerRequestService.getMyRequests(),
          dealService.getMyDeals(),
        ]);

        const rawWaste = wasteRes.status === 'fulfilled' ? (wasteRes.value.data || wasteRes.value || []) : [];
        const rawComps = compsRes.status === 'fulfilled' ? (compsRes.value.data || compsRes.value || []) : [];
        const rawReqs = reqsRes.status === 'fulfilled' ? (reqsRes.value.data || reqsRes.value || []) : [];
        const rawDeals = dealsRes.status === 'fulfilled' ? (dealsRes.value.data || dealsRes.value || []) : [];

        const buyerOrgName = user?.company_name || user?.companyName;

        const buyerResults = [
          // Buyer Own Organization Result
          {
            id: 'buyer_org',
            title: buyerOrgName ? `${buyerOrgName} (My Organization)` : 'Organization information not available',
            type: 'company',
            category: 'Companies',
            description: buyerOrgName ? `Logged in procurement entity • ${user?.email || ''}` : 'No corporate record attached to current session',
            url: '/buyer/settings',
            badge: 'My Organization',
          },

          // Buyer Navigation & Quick Tools
          { id: 'nav_mkt', title: 'Procurement Marketplace & Feedstock Catalog', type: 'navigation', category: 'Navigation', description: 'Browse and source industrial secondary materials and scrap', url: '/buyer/marketplace', badge: 'Marketplace' },
          { id: 'nav_ai_rec', title: 'AI Material Matching & Sourcing Recommendations', type: 'navigation', category: 'Navigation', description: 'Discover feedstock matches computed by the AI Neural Engine', url: '/buyer/ai-recommendations', badge: 'AI Engine' },
          { id: 'nav_reqs', title: 'Material Requirements Desk', type: 'purchase_request', category: 'Purchase Requests', description: 'Publish and manage custom raw material procurement specs', url: '/buyer/requirements', badge: 'Sourcing' },
          { id: 'nav_purch', title: 'Active Purchase Requests & Bids', type: 'purchase_request', category: 'Purchase Requests', description: 'Track formal purchase quotations submitted to manufacturers', url: '/buyer/purchase-requests', badge: 'Requests' },
          { id: 'nav_msg', title: 'Supplier Messages & Trade Chat', type: 'message', category: 'Messages', description: 'Communicate with certified manufacturer suppliers in real-time', url: '/buyer/messages', badge: 'Messages' },
          { id: 'nav_notif', title: 'Procurement Alerts & Match Notifications', type: 'notification', category: 'Notifications', description: 'View instant pings when new compatible feedstock is listed', url: '/notifications', badge: 'Alerts' },

          // Available Materials for Procurement
          ...(Array.isArray(rawWaste) ? rawWaste : []).map((m) => ({
            id: `mat_${m.id}`,
            title: m.title || m.name || 'Available Feedstock',
            type: 'material',
            category: 'Materials',
            description: `Available Feedstock: ${m.quantity || 0} ${m.unit || 'Tons'} • Grade: ${m.quality_grade || 'Grade A'} • ${m.city || 'India'}`,
            url: '/buyer/marketplace',
            badge: `${m.quantity || 0} ${m.unit || 'Tons'}`,
          })),

          // Certified Suppliers
          ...(Array.isArray(rawComps) ? rawComps : []).map((c) => ({
            id: `comp_${c.id}`,
            title: c.company_name || 'Supplier Organization',
            type: 'company',
            category: 'Companies',
            description: `Manufacturer Supplier • ${c.industry || 'Industrial'} • ${c.city || 'India'}`,
            url: `/company/${c.id}`,
            badge: c.verification_status || 'Supplier',
          })),

          // Buyer Requirements & Purchase Requests
          ...(Array.isArray(rawReqs) ? rawReqs : []).map((r) => ({
            id: `req_${r.id}`,
            title: r.material_type || r.title || `Requirement #${r.id}`,
            type: 'purchase_request',
            category: 'Purchase Requests',
            description: `Required: ${r.quantity_needed || 0} ${r.unit || 'Tons'} • Status: ${r.status || 'Active'}`,
            url: '/buyer/requirements',
            badge: r.status || 'Requirement',
          })),

          // Active Deals
          ...(Array.isArray(rawDeals) ? rawDeals : []).map((d) => ({
            id: `deal_${d.id}`,
            title: d.title || `Procurement Deal #${d.deal_code || d.id}`,
            type: 'deal',
            category: 'Deals',
            description: `Status: ${d.status || 'In Progress'} • Total: ${d.currency || '₹'}${Number(d.total_price || d.amount || 0).toLocaleString()} • Sourcing agreement`,
            url: '/buyer/deals',
            badge: d.status || 'Active Deal',
          })),
        ];

        setResults(buyerResults);
      } else {
        // MANUFACTURER DATA: Own organization, listings, buyer demand, deals, messages, reports, navigation
        const [wasteRes, compsRes, reqsRes, dealsRes] = await Promise.allSettled([
          wasteService.getMaterials(),
          companyService.getCompanies(),
          buyerRequestService.getAllRequests(),
          dealService.getMyDeals(),
        ]);

        const rawWaste = wasteRes.status === 'fulfilled' ? (wasteRes.value.data || wasteRes.value || []) : [];
        const rawComps = compsRes.status === 'fulfilled' ? (compsRes.value.data || compsRes.value || []) : [];
        const rawReqs = reqsRes.status === 'fulfilled' ? (reqsRes.value.data || reqsRes.value || []) : [];
        const rawDeals = dealsRes.status === 'fulfilled' ? (dealsRes.value.data || dealsRes.value || []) : [];

        const mfgOrgName = user?.company_name || user?.companyName;

        const mfgResults = [
          // Manufacturer Own Organization Result
          {
            id: 'mfg_org',
            title: mfgOrgName ? `${mfgOrgName} (My Facility)` : 'Organization information not available',
            type: 'company',
            category: 'Companies',
            description: mfgOrgName ? `Logged in manufacturing entity • ${user?.email || ''}` : 'No corporate record attached to current session',
            url: '/manufacturer/settings',
            badge: 'My Facility',
          },

          // Manufacturer Navigation
          { id: 'nav_upload', title: 'Upload Industrial Waste Listing', type: 'navigation', category: 'Navigation', description: 'Create AI-assisted circular byproduct and scrap listing', url: '/manufacturer/upload', badge: 'List Waste' },
          { id: 'nav_dash', title: 'Manufacturer Operations Dashboard', type: 'navigation', category: 'Navigation', description: 'Real-time telemetry, listing stats, and active circular trades', url: '/manufacturer/dashboard', badge: 'Dashboard' },
          { id: 'nav_deals_mfg', title: 'Active Circular Deals & Escrow', type: 'deal', category: 'Deals & Escrow', description: 'Manage circular trade agreements, pickup scheduling, and payments', url: '/manufacturer/deals', badge: 'Deals' },
          { id: 'nav_analytics', title: 'Carbon & Revenue Analytics', type: 'report', category: 'Reports & ESG', description: 'Track diverted landfill tonnage, Scope 3 emission reductions & revenue', url: '/manufacturer/analytics', badge: 'ESG Impact' },
          { id: 'nav_messages', title: 'Buyer Deal Messages & Bids', type: 'message', category: 'Messages', description: 'Chat with verified buyers and negotiate feedstock prices', url: '/manufacturer/messages', badge: 'Messages' },

          // Listed Material Streams
          ...(Array.isArray(rawWaste) ? rawWaste : []).map((m) => ({
            id: `mat_${m.id}`,
            title: m.title || m.name || 'Industrial Material Listing',
            type: 'material',
            category: 'Materials',
            description: `Waste Listing: ${m.quantity || 0} ${m.unit || 'Tons'} • Grade: ${m.quality_grade || 'Grade A'} • Status: ${m.status || 'Active'}`,
            url: '/manufacturer/listings',
            badge: `${m.quantity || 0} ${m.unit || 'Tons'}`,
          })),

          // Buyer Requirements (Inbound demand)
          ...(Array.isArray(rawReqs) ? rawReqs : []).map((r) => ({
            id: `req_${r.id}`,
            title: `Buyer Demand: ${r.material_type || r.title || 'Feedstock'}`,
            type: 'material',
            category: 'Materials',
            description: `Buyer seeking ${r.quantity_needed || 0} ${r.unit || 'Tons'} • High match potential`,
            url: '/manufacturer/buyer-requests',
            badge: 'Buyer Demand',
          })),

          // Verified Buyers / Companies
          ...(Array.isArray(rawComps) ? rawComps : []).map((c) => ({
            id: `comp_${c.id}`,
            title: c.company_name || 'Verified Buyer Entity',
            type: 'company',
            category: 'Companies',
            description: `Buyer Enterprise • ${c.industry || 'Procurement'} • ${c.city || 'India'}`,
            url: `/company/${c.id}`,
            badge: c.verification_status || 'Buyer',
          })),

          // Deals
          ...(Array.isArray(rawDeals) ? rawDeals : []).map((d) => ({
            id: `deal_${d.id}`,
            title: d.title || `Sales Deal #${d.deal_code || d.id}`,
            type: 'deal',
            category: 'Deals & Escrow',
            description: `Status: ${d.status || 'In Progress'} • Revenue: ${d.currency || '₹'}${Number(d.total_price || d.amount || 0).toLocaleString()} • Pickup scheduling`,
            url: '/manufacturer/deals',
            badge: d.status || 'Active Deal',
          })),
        ];

        setResults(mfgResults);
      }
    } catch (e) {
      console.warn('Error fetching role-scoped search data:', e);
    } finally {
      setLoading(false);
    }
  };

  // Filter results dynamically by query and category
  const filteredResults = useMemo(() => {
    return results.filter((item) => {
      if (activeCategory !== 'all' && item.type !== activeCategory) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const matchTitle = (item.title || '').toLowerCase().includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        const matchCat = (item.category || '').toLowerCase().includes(q);
        return matchTitle || matchDesc || matchCat;
      }
      return true;
    });
  }, [results, activeCategory, query]);

  // Dynamic Suggestions generated from actual matching result titles
  const dynamicSuggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const suggestions = results
      .filter((item) => (item.title || '').toLowerCase().includes(q))
      .map((item) => item.title)
      .filter((val, idx, arr) => arr.indexOf(val) === idx);
    return suggestions.slice(0, 5);
  }, [query, results]);

  // Keyboard navigation handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredResults.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredResults.length) % Math.max(1, filteredResults.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredResults[selectedIndex]) {
          const target = filteredResults[selectedIndex];
          saveRecentSearch(query.trim() || target.title);
          onClose();
          navigate(target.url);
        } else if (query.trim()) {
          saveRecentSearch(query.trim());
          onClose();
          navigate(isBuyer ? `/buyer/marketplace?q=${encodeURIComponent(query)}` : isManufacturer ? `/manufacturer/listings?q=${encodeURIComponent(query)}` : `/admin/waste?q=${encodeURIComponent(query)}`);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex, query, recentSearches, navigate, onClose, isBuyer, isManufacturer]);

  const saveRecentSearch = (term) => {
    if (!term || !term.trim() || !user?.id) return;
    const cleanTerm = term.trim();
    const updated = [cleanTerm, ...recentSearches.filter((s) => s.toLowerCase() !== cleanTerm.toLowerCase())].slice(0, 7);
    setRecentSearches(updated);
    try {
      localStorage.setItem(`eco_recent_searches_${user.id}`, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
    if (user?.id) {
      try {
        localStorage.removeItem(`eco_recent_searches_${user.id}`);
      } catch (e) {}
    }
  };

  const handleSelectResult = (item) => {
    saveRecentSearch(query.trim() || item.title);
    onClose();
    navigate(item.url);
  };

  if (!isOpen) return null;

  const placeholderText = isAdmin
    ? 'Search platform users, companies, waste catalog, audit logs...'
    : isBuyer
    ? 'Search available feedstock, suppliers, purchase requests, deals...'
    : 'Search waste listings, buyers, deals, ESG reports...';

  const deskTitle = isAdmin
    ? 'EcoExchange AI • Admin Control Desk'
    : isBuyer
    ? 'EcoExchange AI • Buyer Command Desk'
    : 'EcoExchange AI • Manufacturer Command Desk';

  return (
    <SearchOverlay onClose={onClose}>
      <div className="flex flex-col max-h-[85vh] overflow-hidden">
        {/* Top Input Bar */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-3 bg-white dark:bg-slate-900 sticky top-0 z-20">
          <Search className="w-5 h-5 text-emerald-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={placeholderText}
            className="w-full bg-transparent text-sm sm:text-base font-bold text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />

          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1 text-[10px] font-extrabold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
            <span>ESC</span>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-4 py-2 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/60 dark:border-slate-800">
          <SearchCategory
            categories={categories}
            activeCategory={activeCategory}
            onSelectCategory={(catId) => {
              setActiveCategory(catId);
              setSelectedIndex(0);
            }}
          />
        </div>

        {/* Main Content Area */}
        <div className="p-4 overflow-y-auto space-y-5 custom-sidebar-scrollbar flex-1">
          {/* Recent Searches (When query is empty) */}
          {!query && (
            <RecentSearches
              searches={recentSearches}
              onSelect={(term) => setQuery(term)}
              onClear={handleClearRecentSearches}
            />
          )}

          {/* Quick Actions Grid (When query is empty) */}
          {!query && (
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Quick Actions
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {quickActions.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.label}
                      onClick={() => {
                        onClose();
                        navigate(act.url);
                      }}
                      className="p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-900 transition-all text-left flex items-center gap-2.5 group"
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${act.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {act.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Suggestions while typing */}
          {query && dynamicSuggestions.length > 0 && (
            <SearchSuggestions
              query={query}
              suggestions={dynamicSuggestions}
              onSelect={(s) => setQuery(s)}
            />
          )}

          {/* Search Results List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {query ? `Search Results (${filteredResults.length})` : 'Suggested Results'}
              </span>
            </div>

            {filteredResults.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
                  <Search className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">No results found</h4>
                <p className="text-xs text-slate-500">
                  {isAdmin
                    ? 'Try searching for users, companies, deals, or audit logs.'
                    : isBuyer
                    ? 'Try searching for steel, copper, suppliers, requirements, or deals.'
                    : 'Try searching for waste listings, buyers, deals, or ESG reports.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredResults.map((item, idx) => (
                  <SearchResultCard
                    key={item.id}
                    item={item}
                    isSelected={idx === selectedIndex}
                    onClick={handleSelectResult}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Command Footer Controls */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400 px-5">
          <div className="flex items-center gap-4 text-[11px] font-medium">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-black text-slate-700 dark:text-slate-300">↑</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-black text-slate-700 dark:text-slate-300">↓</kbd> Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-black text-slate-700 dark:text-slate-300">↵</kbd> Select
            </span>
          </div>

          <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
            {deskTitle}
          </span>
        </div>
      </div>
    </SearchOverlay>
  );
};

export default CommandPalette;
