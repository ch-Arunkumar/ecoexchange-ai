import React from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  Building2,
  Handshake,
  MessageSquare,
  FileText,
  LayoutDashboard,
  Sparkles,
  ChevronRight,
  Settings,
  ShoppingBag,
  Users,
  Bell,
  ShieldCheck,
  ShieldAlert,
  ClipboardList,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const iconMap = {
  material: Package,
  company: Building2,
  deal: Handshake,
  message: MessageSquare,
  report: FileText,
  dashboard: LayoutDashboard,
  ai: Sparkles,
  settings: Settings,
  marketplace: ShoppingBag,
  requests: Users,
  purchase_request: ClipboardList,
  user: Users,
  audit: ShieldAlert,
  notification: Bell,
  navigation: LayoutDashboard,
};

const categoryBadgeStyles = {
  material: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  company: 'bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  deal: 'bg-purple-50 text-purple-700 dark:bg-purple-950/80 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  message: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/80 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800',
  report: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
  purchase_request: 'bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  user: 'bg-violet-50 text-violet-700 dark:bg-violet-950/80 dark:text-violet-400 border-violet-200 dark:border-violet-800',
  audit: 'bg-rose-50 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400 border-rose-200 dark:border-rose-800',
  notification: 'bg-pink-50 text-pink-700 dark:bg-pink-950/80 dark:text-pink-400 border-pink-200 dark:border-pink-800',
  navigation: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
};

export const SearchResultCard = ({ item, isSelected, onClick }) => {
  const navigate = useNavigate();
  const IconComponent = iconMap[item.type] || Package;
  const badgeStyle = categoryBadgeStyles[item.type] || categoryBadgeStyles.navigation;

  const handleClick = () => {
    if (onClick) onClick(item);
    if (item.url) navigate(item.url);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={handleClick}
      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
        isSelected
          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 shadow-sm'
          : 'bg-white dark:bg-slate-900/90 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${badgeStyle}`}
        >
          <IconComponent className="w-5 h-5" />
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {item.title}
            </h4>
            <span
              className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${badgeStyle}`}
            >
              {item.category || item.type}
            </span>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {item.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {item.badge && (
          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {item.badge}
          </span>
        )}
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
      </div>
    </motion.div>
  );
};

export default SearchResultCard;
