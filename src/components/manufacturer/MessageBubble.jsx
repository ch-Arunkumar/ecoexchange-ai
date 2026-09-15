import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCheck,
  ShieldAlert,
  FileText,
  Download,
  Eye,
  MapPin,
  ExternalLink,
  Tag,
  CheckCircle2,
  XCircle,
  Building,
  TrendingUp,
  Share2,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';

export const MessageBubble = ({
  msg,
  currentUserId,
  onImagePreview,
  onPdfPreview,
  onAcceptOffer,
  onCounterOffer,
  onRejectOffer,
  onEditMessage,
  onDeleteMessage,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(msg.content || '');

  const senderIdStr = String(msg.senderId || msg.sender_id || '');
  const currentUserIdStr = String(currentUserId || '');
  const isOutgoing = msg.type === 'outgoing' || (senderIdStr && currentUserIdStr && senderIdStr === currentUserIdStr);
  const senderInitial = (msg.senderName || 'U')[0]?.toUpperCase() || 'U';

  const handleSaveEdit = () => {
    if (!editText.trim()) return;
    if (onEditMessage) {
      onEditMessage(msg.id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditText(msg.content || '');
    setIsEditing(false);
  };

  // 1. SYSTEM MESSAGES
  if (msg.type === 'system') {
    return (
      <div className="flex justify-center my-3">
        <div className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 px-4 py-1.5 rounded-full text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 shadow-2xs">
          <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
          <span>{msg.content}</span>
        </div>
      </div>
    );
  }

  // 2. AI RECOMMENDATION CARD
  if (msg.type === 'ai-suggestion' || msg.type === 'ai_recommendation') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="my-3 mx-auto max-w-md bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 text-white p-4 rounded-3xl shadow-lg border border-emerald-500/40 space-y-3"
      >
        <div className="flex items-center justify-between text-xs font-bold text-emerald-300 border-b border-emerald-500/20 pb-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>AI Recommendation Engine</span>
          </div>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
            {msg.confidence || msg.metadata?.matchScore || '98.4% Match'}
          </span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed font-medium">
          {msg.content}
        </p>
        {msg.metadata && (
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
            <div className="bg-slate-800/60 p-2 rounded-xl border border-slate-700/60">
              <span className="text-slate-400 block text-[9px] uppercase font-bold">Suggested Rate</span>
              <span className="font-bold text-emerald-400">{msg.metadata.suggestedPrice || '₹48,500/Lot'}</span>
            </div>
            <div className="bg-slate-800/60 p-2 rounded-xl border border-slate-700/60">
              <span className="text-slate-400 block text-[9px] uppercase font-bold">Carbon Impact</span>
              <span className="font-bold text-teal-400">{msg.metadata.carbonSaved || '-18.4 Tons CO2'}</span>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  // 3. OFFICIAL DEAL CARD
  if (msg.type === 'offer' || msg.type === 'deal_card') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex my-3 ${isOutgoing ? 'justify-end' : 'justify-start'}`}
      >
        <div className="max-w-sm w-full bg-white dark:bg-slate-800 p-4.5 rounded-3xl border-2 border-emerald-500 dark:border-emerald-400 shadow-xl space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Tag className="w-3 h-3" /> Official Deal Card
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              {msg.status || 'Pending Approval'}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Offered Purchase Price</span>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{msg.offerPrice || msg.metadata?.price || '₹48,500'}</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{msg.quantity || msg.metadata?.quantity || '12 Tons'}</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400 dark:text-slate-500 font-semibold">Material:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{msg.material || 'Steel Scrap Fe99'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 dark:text-slate-500 font-semibold">Logistics:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{msg.transport || 'Buyer Arranged Freight'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 dark:text-slate-500 font-semibold">Pickup Target:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{msg.pickupDate || 'Aug 10, 2026'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => onAcceptOffer && onAcceptOffer(msg)}
              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accept Deal</span>
            </button>
            <button
              onClick={() => onCounterOffer && onCounterOffer(msg)}
              className="flex-1 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold text-xs rounded-xl transition-all"
            >
              Counter
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  // 4. MATERIAL CARD
  if (msg.type === 'material_card' || msg.type === 'material') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex my-3 ${isOutgoing ? 'justify-end' : 'justify-start'}`}
      >
        <div className="max-w-sm w-full bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <Tag className="w-3 h-3" /> Material Listing
            </span>
            <span className="text-[10px] text-slate-400">{msg.time || msg.timestamp}</span>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">{msg.content}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{msg.metadata?.description || 'High purity recyclable industrial batch'}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-2xl">
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Quantity</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{msg.metadata?.quantity || '50 Tons'}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-semibold">Est. Price</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{msg.metadata?.price || '₹48,500/Ton'}</span>
            </div>
          </div>

          <button className="w-full py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1.5">
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Full Material Specs</span>
          </button>
        </div>
      </motion.div>
    );
  }

  // 5. IMAGE MESSAGE
  if (msg.type === 'image') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex my-2 gap-2 items-end ${isOutgoing ? 'justify-end' : 'justify-start'}`}
      >
        {!isOutgoing && (
          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
            {senderInitial}
          </div>
        )}
        <div className="max-w-xs space-y-1">
          <div
            onClick={() => onImagePreview && onImagePreview(msg.url || msg.content)}
            className="relative cursor-pointer group rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md bg-slate-100 dark:bg-slate-800"
          >
            <img
              src={msg.url || msg.content}
              alt="Attached preview"
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-bold text-xs backdrop-blur-xs">
              <Eye className="w-4 h-4" />
              <span>Expand Preview</span>
            </div>
          </div>
          {msg.caption && (
            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium px-1">{msg.caption}</p>
          )}
          <div className={`text-[10px] flex items-center justify-end gap-1 px-1 ${isOutgoing ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
            {(msg.isEdited || msg.is_edited) && <span className="text-[9px] italic opacity-80">(edited)</span>}
            <span>{msg.time || msg.timestamp}</span>
            <CheckCheck className="w-3 h-3" />
          </div>
        </div>
        {isOutgoing && (
          <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
            You
          </div>
        )}
      </motion.div>
    );
  }

  // 6. PDF DOCUMENT MESSAGE
  if (msg.type === 'pdf') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex my-2 gap-2 items-end ${isOutgoing ? 'justify-end' : 'justify-start'}`}
      >
        {!isOutgoing && (
          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
            {senderInitial}
          </div>
        )}
        <div className="max-w-sm w-full bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-md space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate">{msg.fileName || msg.content}</h5>
              <span className="text-[10px] text-slate-400 block mt-0.5">{msg.fileSize || '2.4 MB'} • PDF Document</span>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-700">
            <button
              onClick={() => onPdfPreview && onPdfPreview(msg)}
              className="flex-1 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <a
              href={msg.url || '#'}
              download={msg.fileName || 'document.pdf'}
              className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </a>
          </div>

          <div className={`text-[10px] flex items-center justify-end gap-1 ${isOutgoing ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
            <span>{msg.time || msg.timestamp}</span>
            <CheckCheck className="w-3 h-3" />
          </div>
        </div>
        {isOutgoing && (
          <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
            You
          </div>
        )}
      </motion.div>
    );
  }

  // 7. LOCATION CARD MESSAGE
  if (msg.type === 'location') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex my-2 gap-2 items-end ${isOutgoing ? 'justify-end' : 'justify-start'}`}
      >
        {!isOutgoing && (
          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
            {senderInitial}
          </div>
        )}
        <div className="max-w-xs w-full bg-white dark:bg-slate-800 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-md space-y-2">
          <div className="h-28 bg-emerald-950/20 relative flex items-center justify-center border-b border-slate-100 dark:border-slate-700">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg animate-bounce">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="absolute bottom-2 left-2 text-[9px] font-mono bg-slate-900/80 text-emerald-400 px-2 py-0.5 rounded-md">
              {msg.coordinates || '17.3850° N, 78.4867° E'}
            </span>
          </div>

          <div className="p-3 space-y-2">
            <div>
              <h5 className="text-xs font-bold text-slate-900 dark:text-white">{msg.title || 'Pickup Warehouse Yard'}</h5>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{msg.address || 'Industrial Zone, Hub 4, Hyderabad'}</p>
            </div>

            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(msg.address || 'Hyderabad')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Directions</span>
            </a>
          </div>

          <div className={`text-[10px] pb-2 px-3 flex items-center justify-end gap-1 ${isOutgoing ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
            <span>{msg.time || msg.timestamp}</span>
            <CheckCheck className="w-3 h-3" />
          </div>
        </div>
        {isOutgoing && (
          <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
            You
          </div>
        )}
      </motion.div>
    );
  }

  // 8. STANDARD TEXT MESSAGE
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group flex my-2 gap-2 items-end ${isOutgoing ? 'justify-end' : 'justify-start'}`}
    >
      {!isOutgoing && (
        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
          {senderInitial}
        </div>
      )}

      {/* Edit / Delete hover actions for outgoing messages */}
      {isOutgoing && !isEditing && (
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 self-center shadow-xs">
          <button
            onClick={() => setIsEditing(true)}
            className="p-1 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            title="Edit message"
          >
            <Pencil className="w-3 h-3" />
          </button>
          <button
            onClick={() => onDeleteMessage && onDeleteMessage(msg.id)}
            className="p-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            title="Delete message"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}

      <div
        className={`max-w-md px-4 py-3 rounded-3xl text-xs leading-relaxed shadow-2xs ${
          isOutgoing
            ? 'bg-emerald-600 text-white rounded-br-none font-medium'
            : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/80 rounded-bl-none font-medium'
        }`}
      >
        <div className="text-[10px] font-extrabold mb-1 opacity-80">
          {isOutgoing ? 'You' : msg.senderName || 'Partner'}
        </div>

        {isEditing ? (
          <div className="space-y-2 mt-1 min-w-[200px]">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full p-2 text-xs bg-emerald-700 text-white rounded-xl border border-emerald-400 focus:outline-none resize-none font-medium"
              rows={2}
              autoFocus
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                onClick={handleCancelEdit}
                className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white text-[10px] font-bold rounded-lg flex items-center gap-1 transition-colors"
              >
                <X className="w-3 h-3" /> Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-2.5 py-1 bg-white text-emerald-800 hover:bg-emerald-50 text-[10px] font-extrabold rounded-lg flex items-center gap-1 shadow-xs transition-colors"
              >
                <Check className="w-3 h-3" /> Save
              </button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap">{msg.content}</p>
        )}

        <div className={`text-[9px] mt-1.5 flex items-center justify-end gap-1.5 ${isOutgoing ? 'text-emerald-200' : 'text-slate-400 dark:text-slate-400'}`}>
          {(msg.isEdited || msg.is_edited) && (
            <span className="text-[9px] italic font-semibold opacity-90">(edited)</span>
          )}
          <span>{msg.time || msg.timestamp}</span>
          {isOutgoing && <CheckCheck className="w-3.5 h-3.5 text-emerald-200" />}
        </div>
      </div>

      {isOutgoing && (
        <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
          You
        </div>
      )}
    </motion.div>
  );
};

export default MessageBubble;
