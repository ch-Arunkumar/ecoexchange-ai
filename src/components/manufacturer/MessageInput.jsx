import React, { useState, useRef, useEffect } from 'react';
import {
  Smile,
  Paperclip,
  Send,
  Image as ImageIcon,
  FileText,
  MapPin,
  Tag,
  DollarSign,
  X,
  Sparkles,
} from 'lucide-react';

const EMOJI_LIST = [
  '😊', '👍', '🤝', '🌱', '♻️', '🏭', '🚛', '📦', '💰', '📊', '✅', '⚡', '🔥', '💡', '📑', '📍',
  '🙌', '👏', '🎯', '💯', '✨', '🌍', '📐', '🧪', '⚖️', '🛠️', '⭐', '🚀', '📝', '💼'
];

export const MessageInput = ({ onSend, onTyping }) => {
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [activeAttachment, setActiveAttachment] = useState(null);

  const fileInputRef = useRef(null);
  const pdfInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() && !activeAttachment) return;

    if (activeAttachment) {
      onSend({
        type: activeAttachment.type,
        content: text.trim() || activeAttachment.defaultText,
        ...activeAttachment.data,
      });
      setActiveAttachment(null);
    } else {
      onSend({
        type: 'text',
        content: text.trim(),
      });
    }

    setText('');
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
  };

  const handleInputChange = (e) => {
    setText(e.target.value);
    if (onTyping) onTyping();
  };

  const addEmoji = (emoji) => {
    setText((prev) => prev + emoji);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setActiveAttachment({
        type: 'image',
        defaultText: `Shared image: ${file.name}`,
        data: {
          url: imageUrl,
          caption: file.name,
        },
      });
      setShowAttachMenu(false);
    }
  };

  const handlePdfFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setActiveAttachment({
        type: 'pdf',
        defaultText: file.name,
        data: {
          fileName: file.name,
          fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          url: URL.createObjectURL(file),
        },
      });
      setShowAttachMenu(false);
    }
  };

  const attachPresetLocation = () => {
    setActiveAttachment({
      type: 'location',
      defaultText: 'Shared warehouse location for inspection',
      data: {
        title: 'Central Recyclers Yard',
        address: 'Plot 42, Industrial Logistics Hub, Zone B, Hyderabad',
        coordinates: '17.3850° N, 78.4867° E',
      },
    });
    setShowAttachMenu(false);
  };

  const attachPresetMaterial = () => {
    setActiveAttachment({
      type: 'material_card',
      defaultText: 'High Grade Steel Scrap Fe99',
      data: {
        metadata: {
          quantity: '12 Tons',
          price: '₹48,500/Lot',
          description: 'Electric Arc Furnace Grade - 99.2% Fe purity',
        },
      },
    });
    setShowAttachMenu(false);
  };

  const attachPresetDeal = () => {
    setActiveAttachment({
      type: 'deal_card',
      defaultText: 'Official Offer Card',
      data: {
        offerPrice: '₹48,500',
        quantity: '12 Tons',
        material: 'Steel Scrap Lot #908',
        transport: 'Buyer Arranged Logistics',
        pickupDate: 'Aug 12, 2026',
        status: 'Pending Response',
      },
    });
    setShowAttachMenu(false);
  };

  return (
    <div className="relative border-t border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      {/* Hidden native inputs for testing upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageFileChange}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={pdfInputRef}
        onChange={handlePdfFileChange}
        accept="application/pdf"
        className="hidden"
      />

      {/* Attachment Preview Banner before send */}
      {activeAttachment && (
        <div className="px-4 py-2 bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Attached {activeAttachment.type.replace('_', ' ').toUpperCase()}:</span>
            <span className="font-medium truncate max-w-xs text-slate-700 dark:text-slate-200">
              {activeAttachment.data?.fileName || activeAttachment.data?.offerPrice || activeAttachment.defaultText}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveAttachment(null)}
            className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
            title="Remove attachment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Popover Emoji Picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-full left-4 mb-2 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl z-30 w-72 grid grid-cols-6 gap-2">
          {EMOJI_LIST.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => addEmoji(emoji)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl text-lg transition-transform hover:scale-110 flex items-center justify-center"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Popover Attachment Selector */}
      {showAttachMenu && (
        <div className="absolute bottom-full left-12 mb-2 p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl z-30 w-56 space-y-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full px-3 py-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-xl flex items-center gap-2.5 transition-colors"
          >
            <ImageIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Attach Image</span>
          </button>

          <button
            type="button"
            onClick={() => pdfInputRef.current?.click()}
            className="w-full px-3 py-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-xl flex items-center gap-2.5 transition-colors"
          >
            <FileText className="w-4 h-4 text-rose-500" />
            <span>Attach PDF Document</span>
          </button>

          <button
            type="button"
            onClick={attachPresetLocation}
            className="w-full px-3 py-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-xl flex items-center gap-2.5 transition-colors"
          >
            <MapPin className="w-4 h-4 text-amber-500" />
            <span>Share Location</span>
          </button>

          <button
            type="button"
            onClick={attachPresetMaterial}
            className="w-full px-3 py-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-xl flex items-center gap-2.5 transition-colors"
          >
            <Tag className="w-4 h-4 text-indigo-500" />
            <span>Attach Material Card</span>
          </button>

          <button
            type="button"
            onClick={attachPresetDeal}
            className="w-full px-3 py-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-xl flex items-center gap-2.5 transition-colors"
          >
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span>Attach Deal Card</span>
          </button>
        </div>
      )}

      {/* Main Input Form */}
      <form onSubmit={handleSubmit} className="p-3">
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
          {/* Emoji Button */}
          <button
            type="button"
            onClick={() => {
              setShowEmojiPicker(!showEmojiPicker);
              setShowAttachMenu(false);
            }}
            className={`p-2 rounded-xl transition-colors ${
              showEmojiPicker
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-slate-700'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700'
            }`}
            title="Emoji Picker"
          >
            <Smile className="w-5 h-5" />
          </button>

          {/* Attachment Button */}
          <button
            type="button"
            onClick={() => {
              setShowAttachMenu(!showAttachMenu);
              setShowEmojiPicker(false);
            }}
            className={`p-2 rounded-xl transition-colors ${
              showAttachMenu
                ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-slate-700'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700'
            }`}
            title="Attach File or Deal"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {/* Input Text Field */}
          <input
            type="text"
            value={text}
            onChange={handleInputChange}
            placeholder="Type your message, query, or attach a deal card..."
            className="flex-1 bg-transparent text-slate-900 dark:text-white text-xs font-semibold focus:outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2"
          />

          {/* Send Button */}
          <button
            type="submit"
            disabled={!text.trim() && !activeAttachment}
            className={`px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-1.5 flex-shrink-0`}
            title="Send Message"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default MessageInput;
