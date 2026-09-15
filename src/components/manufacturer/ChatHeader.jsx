import React from 'react';
import { MoreVertical, Sparkles, Building2, ArrowLeft, Search, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ChatHeader = ({
  conversation,
  onToggleInfo,
  onBack,
  onToggleSearch,
  isSearchOpen = false,
  chatSearchTerm = '',
  setChatSearchTerm,
}) => {
  const navigate = useNavigate();

  if (!conversation) return null;

  return (
    <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex flex-col gap-2 transition-colors">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Back + Participant Avatar & Details */}
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              title="Back to conversations"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <div className="relative flex-shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
              {conversation.avatar || conversation.buyerName?.[0] || 'C'}
            </div>
            {conversation.online && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-slate-900 dark:text-white leading-tight truncate">
                {conversation.buyerName}
              </h3>
              <button
                onClick={() => navigate(`/company/${conversation.participant?.companyId || conversation.company_id || '1'}`)}
                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 text-[10px] font-bold rounded-lg flex items-center gap-1 hover:underline transition-colors"
              >
                <Building2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate max-w-[120px]">{conversation.company}</span>
              </button>
              <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            </div>

            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {conversation.online ? (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  Online
                </span>
              ) : (
                <span className="font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600 inline-block" />
                  Offline
                </span>
              )}
              <span>•</span>
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {conversation.participant?.role || conversation.role || 'Trading Partner'}
              </span>
            </div>
          </div>

        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={onToggleSearch}
            className={`p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-xl transition-colors ${
              isSearchOpen ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Search in conversation"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expandable Search Input in Chat */}
      {isSearchOpen && (
        <div className="pt-2">
          <input
            type="text"
            value={chatSearchTerm}
            onChange={(e) => setChatSearchTerm(e.target.value)}
            placeholder="Search messages in this chat..."
            className="w-full px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            autoFocus
          />
        </div>
      )}
    </div>
  );
};

export default ChatHeader;
