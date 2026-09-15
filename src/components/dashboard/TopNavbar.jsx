import React, { useState, useEffect } from 'react';
import { Search, Bell, MessageSquare, Menu, Command, HelpCircle, Compass, Wifi, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserProfileDropdown } from '@/components/dashboard/UserProfileDropdown';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import CommandPalette from '@/components/search/CommandPalette';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { notificationService } from '@/services/notificationService';

export const TopNavbar = ({ onOpenSidebar }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isConnected, isReconnecting, isOffline, connectionStatus } = useSocket();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const userRole = (user?.role || '').toLowerCase();
  const isAdmin = userRole === 'admin' || userRole === 'administrator';
  const messagesPath = userRole === 'buyer' ? '/buyer/messages' : '/manufacturer/messages';

  const fetchUnreadCount = async () => {
    try {
      const res = await notificationService.getNotifications();
      const count = res.data?.unreadCount !== undefined
        ? res.data.unreadCount
        : (Array.isArray(res.data?.list)
            ? res.data.list.filter((n) => n.unread || !n.is_read).length
            : (Array.isArray(res.data) ? res.data.filter((n) => !n.is_read && n.unread !== false).length : 0));
      setUnreadCount(count || 0);
    } catch (err) {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [user]);

  return (
    <>
      <header className="h-[72px] bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-colors duration-300">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none"
          aria-label="Open navigation sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex-1 max-w-md">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center justify-between pl-3.5 pr-3 py-2 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 text-xs sm:text-sm transition-all text-left shadow-2xs group"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 transition-colors shrink-0" />
              <span className="truncate">Search materials, companies, deals...</span>
            </div>

            <div className="flex items-center gap-1 text-[10px] font-extrabold text-slate-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0">
              <Command className="w-3 h-3" />
              <span>K</span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Live Real-Time Connection Indicator Badge */}
          <div
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all ${
              isConnected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                : isReconnecting
                ? 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 animate-pulse'
                : 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
            }`}
            title={`Real-Time Engine Status: ${connectionStatus}`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected
                  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                  : isReconnecting
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
            />
            <span>{isConnected ? 'Live' : isReconnecting ? 'Reconnecting' : 'Offline'}</span>
          </div>

          <ThemeToggle />

          {/* Product Tour Button */}
          <button
            onClick={() => navigate('/onboarding')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-extrabold transition-all"
            title="Restart Guided Product Tour"
          >
            <Compass className="w-4 h-4 text-emerald-500" />
            <span>Product Tour</span>
          </button>

          {/* Help Center Icon Button */}
          <button
            onClick={() => navigate('/help')}
            className="p-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none group"
            aria-label="Help Center"
            title="Help Center & AI Assistant"
          >
            <HelpCircle className="w-5 h-5 transition-transform group-hover:scale-110" />
          </button>

          {/* Notification Icon */}
          <button
            onClick={() => navigate('/notifications')}
            className="relative p-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none group"
            aria-label="Notifications"
            title="Notifications & Activity Center"
          >
            <Bell className="w-5 h-5 transition-transform group-hover:scale-110" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-emerald-500 text-[9px] font-black text-white ring-2 ring-white dark:ring-slate-900 animate-pulse">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {/* Message Icon (Hidden for Admin) */}
          {!isAdmin && (
            <button
              onClick={() => navigate(messagesPath)}
              className="relative p-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none group"
              aria-label="Messages"
            >
              <MessageSquare className="w-5 h-5 transition-transform group-hover:scale-110" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-white dark:ring-slate-900" />
            </button>
          )}

          <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 hidden sm:block" />

          <UserProfileDropdown />
        </div>
      </header>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </>
  );
};

export default TopNavbar;
