import React from 'react';
import { Search, Pin, PinOff, CheckCheck, Clock, MessageSquare, Sparkles, X } from 'lucide-react';

export const ConversationList = ({
  conversations = [],
  activeId,
  onSelect,
  searchTerm = '',
  setSearchTerm,
  filter = 'All',
  setFilter,
  onTogglePin,
  isLoading = false,
  onOpenNewConversationModal,
}) => {
  const totalUnread = conversations.reduce((acc, c) => acc + (c.unread || c.unreadCount || 0), 0);

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-slate-900 transition-colors overflow-hidden min-w-0">
      {/* Header & Search Bar */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800/80 space-y-3 bg-slate-50/50 dark:bg-slate-950/40 shrink-0">
        {/* Title Row with Unread Badge and Compact Action */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight shrink-0">
              Messages
            </h2>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/90 text-emerald-700 dark:text-emerald-400 font-extrabold text-[11px] border border-emerald-200 dark:border-emerald-800 shrink-0">
              {totalUnread}
            </span>
          </div>

          {onOpenNewConversationModal && (
            <button
              onClick={onOpenNewConversationModal}
              className="h-8 px-3 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer shrink-0"
              title="Start a new conversation"
            >
              <span>+</span>
              <span>New Conversation</span>
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-9 pr-8 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium placeholder:text-slate-400 shadow-2xs transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Badges */}
        <div className="flex bg-slate-200/60 dark:bg-slate-800/80 p-1 rounded-xl gap-1">
          {['All', 'Unread', 'Pinned', 'Archived'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition-all ${
                filter === f
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation List / Loading / Empty */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 custom-scrollbar">
        {isLoading ? (
          // Skeleton Loading
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
                <div className="flex-1 space-y-2 min-w-0">
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-800/60 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : conversations.length === 0 ? (
          // No Conversations Empty State
          <div className="p-8 text-center flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
              <MessageSquare className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 max-w-[200px]">
              {searchTerm ? 'No conversations matching your search.' : 'No conversations found.'}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
              >
                Clear search query
              </button>
            )}
          </div>
        ) : (
          // Conversations items
          conversations.map((conv) => {
            const isActive = String(conv.id) === String(activeId);
            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={`group relative p-3.5 cursor-pointer transition-all flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                  isActive
                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-l-4 border-emerald-600 dark:border-emerald-400'
                    : ''
                }`}
              >
                {/* Avatar with Online indicator */}
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    {conv.avatar || 'P'}
                  </div>
                  {conv.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {conv.buyerName}
                    </h4>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                      {conv.timestamp}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <span className="truncate max-w-[150px]">{conv.company}</span>
                    <span className={`text-[10px] font-bold shrink-0 flex items-center gap-1 ${
                      conv.online ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                    }`}>
                      {conv.online && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />}
                      {conv.online ? 'Online' : 'Offline'}
                    </span>
                  </div>


                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate max-w-[190px]">
                      {conv.lastMessage}
                    </p>

                    {/* Unread badge & Pin status */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {conv.unread > 0 && (
                        <span className="px-1.5 py-0.5 text-[10px] font-black rounded-full bg-emerald-600 text-white leading-none">
                          {conv.unread}
                        </span>
                      )}
                      {conv.isPinned && (
                        <Pin className="w-3 h-3 text-amber-500 fill-amber-500" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Hover Action Menu */}
                {onTogglePin && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePin(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-amber-500 rounded-md transition-opacity"
                    title={conv.isPinned ? 'Unpin thread' : 'Pin thread'}
                  >
                    {conv.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ConversationList;
