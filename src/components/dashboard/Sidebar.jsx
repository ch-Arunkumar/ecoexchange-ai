import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { BrandLogo } from '@/components/common/BrandLogo';
import {
  LayoutDashboard,
  PlusCircle,
  Package,
  Sparkles,
  ShoppingBag,
  BarChart3,
  MessageSquare,
  CreditCard,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Factory,
  Building2,
  AlertTriangle,
  FileText,
  Handshake,
} from 'lucide-react';

export const Sidebar = ({ collapsed = false, setCollapsed, mobileOpen = false, onClose }) => {
  const { isDarkMode } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (onClose) onClose();
    await logout();
  };

  // Robust canonical role detection
  const rawRole = (user?.role?.name || user?.role || user?.roleName || '').toString().toLowerCase().trim();
  const isBuyer = rawRole === 'buyer';
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const isManufacturer = !isBuyer && !isAdmin;

  // Role-Specific Identity Configuration
  const getRoleIdentity = () => {
    if (isAdmin) {
      return {
        title: 'EcoExchange AI',
        portal: 'ADMIN CONTROL CENTER',
        icon: ShieldCheck,
        iconBg: 'bg-rose-500/10 text-rose-500 border border-rose-500/20 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800',
        badgeBg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800',
      };
    }
    if (isBuyer) {
      return {
        title: 'EcoExchange AI',
        portal: 'BUYER PORTAL',
        icon: ShoppingBag,
        iconBg: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800',
        badgeBg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
      };
    }
    // Default: Manufacturer
    return {
      title: 'EcoExchange AI',
      portal: 'MANUFACTURER PORTAL',
      icon: Factory,
      iconBg: 'bg-blue-500/10 text-blue-500 border border-blue-500/20 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-800',
      badgeBg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
    };
  };

  const roleIdentity = getRoleIdentity();
  const RoleIcon = roleIdentity.icon;

  // Dynamic Menu depending on authentic user role
  const getNavItems = () => {
    if (isBuyer) {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/buyer/dashboard' },
        { icon: ShoppingBag, label: 'Browse Materials', path: '/buyer/marketplace' },
        { icon: Package, label: 'My Orders', path: '/orders' },
        { icon: MessageSquare, label: 'Messages', path: '/buyer/messages' },
        { icon: Sparkles, label: 'AI Recommendations', path: '/buyer/ai-recommendations' },
        { icon: FileText, label: 'Purchase Requests', path: '/buyer/purchase-requests' },
      ];
    }

    if (isAdmin) {
      return [
        { icon: LayoutDashboard, label: 'Admin Dashboard', path: '/admin/dashboard' },
        { icon: Package, label: 'Orders Desk', path: '/orders' },
        { icon: ShieldCheck, label: 'User Management', path: '/admin/users' },
        { icon: Building2, label: 'Company Management', path: '/admin/companies' },
        { icon: Package, label: 'Waste Management', path: '/admin/waste' },
        { icon: FileText, label: 'Buyer Requirements', path: '/admin/buyer-requirements' },
        { icon: AlertTriangle, label: 'AI Monitoring', path: '/admin/ai-monitoring' },
        { icon: FileText, label: 'Reports', path: '/admin/reports' },
      ];
    }

    // Default: Manufacturer Menu (Clean items)
    return [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/manufacturer/dashboard' },
      { icon: Package, label: 'Materials', path: '/manufacturer/listings' },
      { icon: Package, label: 'Orders', path: '/orders' },
      { icon: ShoppingBag, label: 'Buyer Requests', path: '/manufacturer/buyer-requests' },
      { icon: MessageSquare, label: 'Messages', path: '/manufacturer/messages' },
      { icon: BarChart3, label: 'Analytics', path: '/manufacturer/analytics' },
    ];
  };

  const handleLogoClick = () => {
    let dashboardPath = '/manufacturer/dashboard';
    if (isBuyer) dashboardPath = '/buyer/dashboard';
    else if (isAdmin) dashboardPath = '/admin/dashboard';

    // Perform actual full page reload/refresh to target dashboard
    window.location.href = dashboardPath;
  };

  const navItems = getNavItems();

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-30 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 transition-all duration-300 z-40 flex flex-col justify-between ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-20' : 'lg:w-64'}`}
      >
        {/* 1. Top Platform Identity Box (Aligned with TopNavbar) */}
        <div className="h-[72px] px-4 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={handleLogoClick}
            title={`Refresh ${roleIdentity.portal}`}
            className={`flex items-center gap-3 overflow-hidden text-left cursor-pointer hover:opacity-85 transition-opacity focus:outline-none ${
              collapsed ? 'mx-auto' : ''
            }`}
          >
            <BrandLogo size="md" />
            {!collapsed && (
              <div className="min-w-0">
                <h2 className="text-sm font-black text-slate-900 dark:text-white tracking-tight leading-none truncate">
                  {roleIdentity.title}
                </h2>
                <span className={`inline-block mt-1 text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md border ${roleIdentity.badgeBg}`}>
                  {roleIdentity.portal}
                </span>
              </div>
            )}
          </button>
        </div>

        {/* 2. Navigation Heading & Collapse Toggle */}
        <div className="pt-4 pb-2 px-4 flex justify-between items-center shrink-0">
          {!collapsed && (
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">
              NAVIGATION
            </span>
          )}
          <button
            type="button"
            onClick={setCollapsed}
            className={`p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
              collapsed ? 'mx-auto' : 'ml-auto'
            }`}
            aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* 3. Dynamic Nav Items */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-xs transition-all ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/20'
                      : isDarkMode
                      ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </div>

        {/* 4. Bottom Profile / Help & Logout */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-1 shrink-0">
          <NavLink
            to="/help"
            title={collapsed ? 'Help Center' : undefined}
            onClick={onClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs transition-all ${
              collapsed ? 'justify-center' : ''
            } ${
              isDarkMode
                ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Help Center</span>}
          </NavLink>

          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
