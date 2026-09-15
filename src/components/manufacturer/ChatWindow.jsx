import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatHeader } from '@/components/manufacturer/ChatHeader';
import { MessageBubble } from '@/components/manufacturer/MessageBubble';
import { MessageInput } from '@/components/manufacturer/MessageInput';
import { MessageSquare, AlertTriangle, RefreshCw, X, Download, FileText, CheckCircle2 } from 'lucide-react';

export const ChatWindow = ({
  conversation,
  messages = [],
  currentUserId,
  onSendMessage,
  onBack,
  partnerTyping = false,
  isLoading = false,
  error = null,
  onRetry,
  onAcceptOffer,
  onCounterOffer,
  onOpenNewConversationModal,
  onEditMessage,
  onDeleteMessage,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [chatSearchTerm, setChatSearchTerm] = useState('');

  // Preview Modals
  const [previewImage, setPreviewImage] = useState(null);
  const [previewPdf, setPreviewPdf] = useState(null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, partnerTyping]);

  if (!conversation) {
    return (
      <div className="flex-1 w-full h-full min-h-0 min-w-0 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 p-6 sm:p-10 text-center transition-colors">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400 shadow-xs">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">No conversation selected</h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mb-6">
          Select an existing conversation from the list or start a new negotiation thread with a verified contact.
        </p>
        {onOpenNewConversationModal && (
          <button
            onClick={onOpenNewConversationModal}
            className="h-10 px-5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>+ New Conversation</span>
          </button>
        )}
      </div>
    );
  }

  // Filter messages if search is active
  const filteredMessages = chatSearchTerm
    ? messages.filter((m) =>
        m.content?.toLowerCase().includes(chatSearchTerm.toLowerCase()) ||
        m.fileName?.toLowerCase().includes(chatSearchTerm.toLowerCase())
      )
    : messages;

  return (
    <div className="flex-1 flex h-full overflow-hidden bg-slate-50/50 dark:bg-slate-950/80 transition-colors relative min-h-0">
      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col h-full min-w-0 min-h-0 overflow-hidden">
        {/* Header */}
        <ChatHeader
          conversation={conversation}
          onToggleInfo={() => setShowRightPanel(!showRightPanel)}
          onBack={onBack}
          onToggleSearch={() => setIsSearchOpen(!isSearchOpen)}
          isSearchOpen={isSearchOpen}
          chatSearchTerm={chatSearchTerm}
          setChatSearchTerm={setChatSearchTerm}
        />

        {/* Error Banner */}
        {error && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/80 border-b border-rose-200 dark:border-rose-800/80 flex items-center justify-between text-xs text-rose-800 dark:text-rose-200 px-4 flex-shrink-0">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Unable to load messages.</span>
            </div>
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition-colors flex items-center gap-1 text-[11px]"
              >
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}

        {/* Scrollable Message List / Empty State / Loading */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-3 custom-scrollbar">
          {isLoading ? (
            <div className="space-y-4 p-4">
              <div className="h-10 w-2/3 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
              <div className="h-14 w-1/2 bg-emerald-100 dark:bg-emerald-950/60 rounded-2xl ml-auto animate-pulse" />
              <div className="h-10 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
              <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">No messages yet.</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                {chatSearchTerm ? 'No messages match your search term.' : 'Send a message to start real-time deal negotiations.'}
              </p>
            </div>
          ) : (
            filteredMessages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                currentUserId={currentUserId}
                onImagePreview={(url) => setPreviewImage(url)}
                onPdfPreview={(pdf) => setPreviewPdf(pdf)}
                onAcceptOffer={onAcceptOffer}
                onCounterOffer={onCounterOffer}
                onEditMessage={onEditMessage}
                onDeleteMessage={onDeleteMessage}
              />
            ))
          )}

          {/* Partner Typing Indicator */}
          {partnerTyping && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 italic bg-emerald-50 dark:bg-emerald-950/60 px-3 py-2 rounded-full w-fit">
              <span>{conversation.buyerName} is typing</span>
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="flex-shrink-0 border-t border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs">
          <MessageInput onSend={onSendMessage} />
        </div>
      </div>

      {/* IMAGE PREVIEW LIGHTBOX MODAL */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setPreviewImage(null)}
          >
            <div className="relative max-w-3xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute -top-12 right-0 p-2 bg-slate-800 text-white rounded-full hover:bg-rose-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={previewImage}
                alt="Full Preview"
                className="max-h-[80vh] w-auto rounded-3xl shadow-2xl border border-slate-700 object-contain"
              />
              <div className="mt-4 flex items-center gap-3">
                <a
                  href={previewImage}
                  download="chat_attachment.jpg"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Original Image</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF PREVIEW MODAL */}
      <AnimatePresence>
        {previewPdf && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setPreviewPdf(null)}
          >
            <div
              className="relative max-w-xl w-full bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate max-w-xs">
                      {previewPdf.fileName || previewPdf.name || 'Document.pdf'}
                    </h4>
                    <span className="text-[10px] text-slate-400">{previewPdf.fileSize || '2.4 MB'} • Verified Document</span>
                  </div>
                </div>
                <button
                  onClick={() => setPreviewPdf(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Simulated PDF Viewer box */}
              <div className="h-64 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center p-6 space-y-3">
                <FileText className="w-12 h-12 text-rose-500/60 animate-pulse" />
                <div>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">PDF Document Ready</h5>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                    Chemical purity analysis and environmental weight bridge certificates verified by EcoExchange AI.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setPreviewPdf(null)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                >
                  Close
                </button>
                <a
                  href={previewPdf.url || '#'}
                  download={previewPdf.fileName || 'document.pdf'}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Document</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatWindow;
