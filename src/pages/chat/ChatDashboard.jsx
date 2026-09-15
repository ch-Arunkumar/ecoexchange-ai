import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { ConversationList } from '@/components/manufacturer/ConversationList';
import { ChatWindow } from '@/components/manufacturer/ChatWindow';
import { NewConversationModal } from '@/components/chat/NewConversationModal';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '@/services/api';
import { chatService } from '@/services/chatService';
import { useAuth } from '@/context/AuthContext';

export const ChatDashboard = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messagesMap, setMessagesMap] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('All');
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isNewConvModalOpen, setIsNewConvModalOpen] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState(new Set());

  const socketRef = useRef(null);

  const mapApiConversation = (c) => {
    const rawOtherId = c.participant?.id || (String(c.user1_id) === String(user?.id) ? c.user2_id : c.user1_id) || '';
    return {
      id: String(c.id),
      buyerName: c.participant?.name || c.buyerName || 'Trading Partner',
      company: c.participant?.company || c.company || 'Enterprise Company',
      material: c.material || c.materialName || 'Industrial Feedstock',
      avatar: (c.participant?.name || c.buyerName || 'P')[0]?.toUpperCase() || 'P',
      lastMessage: c.lastMessage || 'No messages yet',
      timestamp: c.timestamp || 'Recent',
      unread: c.unreadCount || c.unread || 0,
      participant: {
        id: String(rawOtherId),
        name: c.participant?.name || c.buyerName || 'Trading Partner',
        company: c.participant?.company || c.company || 'Enterprise Company',
        role: c.participant?.role || 'Trading Partner',
      },
      isPinned: !!c.isPinned,
      isArchived: !!c.isArchived,
      location: c.location || '',
      aiScore: c.aiScore || '',
      offerPrice: c.offerPrice || '',
    };
  };

  const mapApiMessage = (m) => ({
    id: String(m.id || `msg_${Date.now()}_${Math.random()}`),
    senderId: String(m.sender_id || m.senderId || ''),
    senderName: m.senderName || m.sender_name || (String(m.sender_id || m.senderId) === String(user?.id) ? 'You' : 'Trading Partner'),
    type: m.type || 'text',
    content: m.content || m.message || '',
    time: m.timestamp || m.time || (m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
    timestamp: m.timestamp || m.time || (m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
    read: !!m.read || !!m.is_read,
  });

  const activeConvIdRef = useRef(activeConvId);
  useEffect(() => {
    activeConvIdRef.current = activeConvId;
  }, [activeConvId]);

  // Fetch initial conversations on mount
  const fetchConversations = async (targetActiveId = null) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await chatService.getConversations();
      const rawConvs = res.data || res || [];
      const formatted = Array.isArray(rawConvs) ? rawConvs.map(mapApiConversation) : [];
      setConversations(formatted);
      const toSelect = targetActiveId || activeConvIdRef.current;
      if (toSelect && formatted.some((c) => String(c.id) === String(toSelect))) {
        setActiveConvId(String(toSelect));
      } else if (formatted.length > 0 && !activeConvIdRef.current) {
        setActiveConvId(formatted[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
      setError('Failed to load active conversations from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch message history for selected conversation & join room
  useEffect(() => {
    if (!activeConvId) return;

    const fetchMessages = async () => {
      setIsMessagesLoading(true);
      try {
        const res = await chatService.getConversationById(activeConvId);
        const rawMsgs = res.data || res || [];
        const formatted = Array.isArray(rawMsgs) ? rawMsgs.map(mapApiMessage) : [];
        setMessagesMap((prev) => ({
          ...prev,
          [activeConvId]: formatted,
        }));
      } catch (err) {
        console.error(`Failed to load messages for conversation ${activeConvId}:`, err);
      } finally {
        setIsMessagesLoading(false);
      }
    };

    fetchMessages();

    // Join active conversation room over persistent socket
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('join_conversation', { conversationId: activeConvId });
    }

    return () => {
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('leave_conversation', { conversationId: activeConvId });
      }
    };
  }, [activeConvId]);

  // Persistent Socket.IO Lifecycle (Runs once per user session)
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socketInstance = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socketInstance;

    const handleIncomingMessage = (rawMsg) => {
      if (!rawMsg) return;
      const formatted = mapApiMessage(rawMsg);
      const targetConvId = String(rawMsg.conversationId || rawMsg.conversation_id || activeConvIdRef.current);

      // Append message to active messages map
      setMessagesMap((prev) => {
        const currentList = prev[targetConvId] || [];
        if (currentList.some((m) => String(m.id) === String(formatted.id))) {
          return prev;
        }
        return {
          ...prev,
          [targetConvId]: [...currentList, formatted],
        };
      });

      // Update conversations list
      setConversations((prev) => {
        const exists = prev.some((c) => String(c.id) === targetConvId);
        if (!exists) {
          fetchConversations();
          return prev;
        }

        const isCurrentlyActive = String(targetConvId) === String(activeConvIdRef.current);
        return prev.map((c) =>
          String(c.id) === targetConvId
            ? {
                ...c,
                lastMessage: formatted.content || 'New message received',
                timestamp: 'Just now',
                unread: isCurrentlyActive ? 0 : (c.unread || 0) + 1,
              }
            : c
        );
      });
    };

    // Presence Handlers
    socketInstance.on('online_users_list', ({ onlineUserIds: ids }) => {
      if (Array.isArray(ids)) {
        setOnlineUserIds(new Set(ids.map(String)));
      }
    });

    socketInstance.on('user_online', ({ userId }) => {
      if (userId) {
        setOnlineUserIds((prev) => new Set([...prev, String(userId)]));
      }
    });

    socketInstance.on('user_offline', ({ userId }) => {
      if (userId) {
        setOnlineUserIds((prev) => {
          const next = new Set(prev);
          next.delete(String(userId));
          return next;
        });
      }
    });

    socketInstance.on('connect', () => {
      socketInstance.emit('get_online_users');
      if (activeConvIdRef.current) {
        socketInstance.emit('join_conversation', { conversationId: activeConvIdRef.current });
      }
    });

    socketInstance.on('reconnect', () => {
      socketInstance.emit('get_online_users');
      fetchConversations();
      if (activeConvIdRef.current) {
        socketInstance.emit('join_conversation', { conversationId: activeConvIdRef.current });
      }
    });

    socketInstance.on('user_typing', ({ conversationId, isTyping }) => {
      if (String(conversationId) === String(activeConvIdRef.current)) {
        setPartnerTyping(isTyping);
      }
    });

    socketInstance.on('message_sent', handleIncomingMessage);
    socketInstance.on('message_received', handleIncomingMessage);
    socketInstance.on('new_message', handleIncomingMessage);

    socketInstance.on('connect_error', (err) => {
      console.warn('Socket.IO connection notice:', err.message);
    });

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, [user?.id]);

  // Dynamic Presence Enrichment for all conversations
  const conversationsWithPresence = useMemo(() => {
    return conversations.map((conv) => {
      const otherId = String(conv.participant?.id || '');
      const isOnline = Boolean(otherId && onlineUserIds.has(otherId));
      return {
        ...conv,
        online: isOnline,
        lastSeen: isOnline ? 'Online' : 'Offline',
      };
    });
  }, [conversations, onlineUserIds]);

  // Handle Pin Toggle
  const handleTogglePin = async (convId) => {
    try {
      await chatService.togglePin(convId);
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, isPinned: !c.isPinned } : c))
      );
    } catch (err) {
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, isPinned: !c.isPinned } : c))
      );
    }
  };

  // Active conversation object (with real-time presence)
  const activeConversation = useMemo(() => {
    if (!conversationsWithPresence.length) return null;
    return conversationsWithPresence.find((c) => String(c.id) === String(activeConvId)) || conversationsWithPresence[0];
  }, [conversationsWithPresence, activeConvId]);

  // Active messages list
  const activeMessages = useMemo(() => {
    if (!activeConvId) return [];
    return messagesMap[activeConvId] || [];
  }, [messagesMap, activeConvId]);

  // Filtered conversations
  const filteredConversations = useMemo(() => {
    return conversationsWithPresence.filter((conv) => {
      const matchesSearch =
        (conv.buyerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (conv.company || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (conv.material || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (conv.lastMessage || '').toLowerCase().includes(searchTerm.toLowerCase());

      if (filter === 'Unread') return matchesSearch && conv.unread > 0;
      if (filter === 'Pinned') return matchesSearch && conv.isPinned;
      if (filter === 'Archived') return matchesSearch && conv.isArchived;
      return matchesSearch;
    });
  }, [conversationsWithPresence, searchTerm, filter]);


  // Send message handler via REST API & Socket
  const handleSendMessage = async (msgPayload) => {
    if (!activeConvId) return;
    const contentText = msgPayload.content || '';
    if (!contentText.trim() && msgPayload.type === 'text') return;

    try {
      const res = await chatService.sendMessage(activeConvId, {
        content: contentText,
        receiverId: activeConversation?.participant?.id || 2,
      });

      const sentMsg = mapApiMessage(res.data || res);
      
      setMessagesMap((prev) => {
        const list = prev[activeConvId] || [];
        if (list.some((m) => String(m.id) === String(sentMsg.id))) return prev;
        return {
          ...prev,
          [activeConvId]: [...list, sentMsg],
        };
      });

      setConversations((prev) =>
        prev.map((c) =>
          String(c.id) === String(activeConvId)
            ? {
                ...c,
                lastMessage: sentMsg.content || 'Message sent',
                timestamp: 'Just now',
                unread: 0,
              }
            : c
        )
      );
    } catch (err) {
      console.error('Failed to send message:', err);
      setError('Failed to send message to server.');
    }
  };

  // Accept Deal Offer handler
  const handleAcceptOffer = (offerMsg) => {
    handleSendMessage({
      type: 'text',
      content: `✅ Deal Offer Accepted! Proceeding to generate Escrow Purchase Invoice for ${offerMsg.offerPrice || offerMsg.quantity}.`,
    });
  };

  // Counter Deal Offer handler
  const handleCounterOffer = (offerMsg) => {
    handleSendMessage({
      type: 'text',
      content: `Counter Offer Submitted: ₹50,000 for ${offerMsg.quantity || '12 Tons'}.`,
    });
  };

  // Edit message handler
  const handleEditMessage = async (messageId, newContent) => {
    if (!messageId || !newContent.trim()) return;
    try {
      await chatService.updateMessage(messageId, newContent);
      setMessagesMap((prev) => {
        const currentList = prev[activeConvId] || [];
        return {
          ...prev,
          [activeConvId]: currentList.map((m) =>
            String(m.id) === String(messageId)
              ? { ...m, content: newContent, isEdited: true }
              : m
          ),
        };
      });
    } catch (err) {
      console.error('Failed to edit message:', err);
    }
  };

  // Delete message handler
  const handleDeleteMessage = async (messageId) => {
    if (!messageId) return;
    try {
      await chatService.deleteMessage(messageId);
      setMessagesMap((prev) => {
        const currentList = prev[activeConvId] || [];
        return {
          ...prev,
          [activeConvId]: currentList.filter((m) => String(m.id) !== String(messageId)),
        };
      });
    } catch (err) {
      console.error('Failed to delete message:', err);
    }
  };

  return (
    <div className="h-[calc(100vh-7rem)] sm:h-[calc(100vh-8rem)] min-h-[520px] w-full max-w-full flex flex-col min-w-0">
      <Helmet>
        <title>Real-Time Messages | EcoExchange AI</title>
      </Helmet>

      {/* Main 2-Panel Responsive Chat Workspace */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col md:flex-row transition-colors h-full min-h-0 min-w-0 w-full">
        {/* PANEL 1: LEFT CONVERSATIONS LIST */}
        <div
          className={`w-full md:w-[340px] lg:w-[360px] md:shrink-0 h-full border-r border-slate-200/80 dark:border-slate-800 flex flex-col overflow-hidden min-h-0 min-w-0 ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <ConversationList
            conversations={filteredConversations}
            activeId={activeConvId}
            onSelect={(id) => {
              setActiveConvId(id);
              setMobileShowChat(true);
              setConversations((prev) =>
                prev.map((c) => (String(c.id) === String(id) ? { ...c, unread: 0 } : c))
              );
            }}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filter={filter}
            setFilter={setFilter}
            onTogglePin={handleTogglePin}
            isLoading={isLoading}
            onOpenNewConversationModal={() => setIsNewConvModalOpen(true)}
          />
        </div>

        {/* PANEL 2: RIGHT MAIN CHAT WINDOW */}
        <div
          className={`flex-1 h-full min-w-0 min-h-0 flex flex-col overflow-hidden ${
            !mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <ChatWindow
            conversation={activeConversation}
            messages={activeMessages}
            currentUserId={user?.id}
            onSendMessage={handleSendMessage}
            onBack={() => setMobileShowChat(false)}
            partnerTyping={partnerTyping}
            isLoading={isMessagesLoading}
            error={error}
            onRetry={() => setError(null)}
            onAcceptOffer={handleAcceptOffer}
            onCounterOffer={handleCounterOffer}
            onOpenNewConversationModal={() => setIsNewConvModalOpen(true)}
            onEditMessage={handleEditMessage}
            onDeleteMessage={handleDeleteMessage}
          />
        </div>
      </div>

      <NewConversationModal
        isOpen={isNewConvModalOpen}
        onClose={() => setIsNewConvModalOpen(false)}
        onConversationCreated={async (newConvId) => {
          const stringId = String(newConvId);
          setActiveConvId(stringId);
          activeConvIdRef.current = stringId;
          setMobileShowChat(true);
          await fetchConversations(stringId);
        }}
      />
    </div>
  );
};

export default ChatDashboard;
