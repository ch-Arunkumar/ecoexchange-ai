import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, UserCheck, Building2, Loader2, MessageSquarePlus } from 'lucide-react';
import { userService } from '@/services/userService';
import { companyService } from '@/services/companyService';
import { chatService } from '@/services/chatService';

export const NewConversationModal = ({ isOpen, onClose, onConversationCreated }) => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchContacts();
    }
  }, [isOpen]);

  const fetchContacts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await userService.getContacts();
      const rawUsers = res.data || res || [];
      const usersList = Array.isArray(rawUsers) ? rawUsers : [];

      const formatted = usersList.map((u) => ({
        id: u.id,
        name: u.full_name || u.fullName || u.email || 'Trading Partner',
        email: u.email || '',
        role: u.role || 'Manufacturer',
        company: u.company_name || 'Enterprise Company',
      }));

      setContacts(formatted);
    } catch (err) {
      console.error('Failed to load contacts:', err);
      setError('Failed to fetch platform trading contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectContact = async (contact) => {
    setCreating(true);
    setError(null);
    let convId = null;
    try {
      const res = await chatService.createConversation(contact.id);
      const convData = res.data || res;
      convId = convData?.id || convData;
    } catch (err) {
      console.error('Failed to create conversation:', err);
      const msg = typeof err === 'string' ? err : err?.message || 'Could not create conversation with selected user';
      setError(msg);
      setCreating(false);
      return;
    }

    setCreating(false);
    onClose();
    if (onConversationCreated && convId) {
      try {
        onConversationCreated(convId);
      } catch (err) {
        console.error('Error in onConversationCreated handler:', err);
      }
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl z-10 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-black text-slate-900 dark:text-white">New Conversation</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search user, company, or role..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              autoFocus
            />
          </div>

          {error && <div className="text-xs font-bold text-rose-500 text-center">{error}</div>}

          <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {loading ? (
              <div className="py-8 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
                <span className="text-xs font-semibold">Loading platform contacts...</span>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="py-8 text-center text-xs font-semibold text-slate-400">
                No users found.
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => !creating && handleSelectContact(contact)}
                  className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/40 hover:border-emerald-200 dark:hover:border-emerald-800/60 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
                      {contact.name[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {contact.name}
                      </h4>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          {contact.company}
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">{contact.role}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {creating ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    ) : (
                      <UserCheck className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default NewConversationModal;
