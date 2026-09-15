import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';
import { chatService } from '@/services/chatService';

export const useLiveChat = (conversationId, dealId = null) => {
  const { socket, isConnected, joinConversation, leaveConversation, joinDeal, leaveDeal, sendMessage: socketSendMessage, sendTyping } = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [typingPartner, setTypingPartner] = useState(null);
  const typingTimeoutRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    if (!conversationId) {
      setLoading(false);
      return;
    }
    try {
      const res = await chatService.getMessages(conversationId);
      const list = res.data || res || [];
      setMessages(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn('Failed to load chat history:', err.message);
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  // Initial fetch and offline fallback polling
  useEffect(() => {
    fetchMessages();

    let pollInterval = null;
    if (!isConnected && conversationId) {
      // 30s offline fallback polling
      pollInterval = setInterval(() => {
        fetchMessages();
      }, 30000);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [fetchMessages, isConnected, conversationId]);

  // Room Subscription Lifecycle
  useEffect(() => {
    if (conversationId) {
      joinConversation(conversationId);
    }
    if (dealId) {
      joinDeal(dealId);
    }

    return () => {
      if (conversationId) leaveConversation(conversationId);
      if (dealId) leaveDeal(dealId);
    };
  }, [conversationId, dealId, joinConversation, leaveConversation, joinDeal, leaveDeal]);

  // Real-time socket message listeners
  useEffect(() => {
    if (!socket) return;

    const handleIncomingMessage = (newMsg) => {
      const msgConvId = String(newMsg.conversationId || newMsg.conversation_id || '');
      const currentConvId = String(conversationId || '');
      const msgDealId = String(newMsg.dealId || '');
      const currentDealId = String(dealId || '');

      const isMatch = (msgConvId && currentConvId && msgConvId === currentConvId) ||
                      (msgDealId && currentDealId && msgDealId === currentDealId);

      if (!isMatch) return;

      setMessages((prev) => {
        // Prevent duplicate messages
        const exists = prev.some((m) => String(m.id) === String(newMsg.messageId || newMsg.id));
        if (exists) return prev;

        // Replace any optimistic message matching clientTempId
        if (newMsg.clientTempId) {
          const tempIdx = prev.findIndex((m) => m.id === newMsg.clientTempId);
          if (tempIdx !== -1) {
            const updated = [...prev];
            updated[tempIdx] = { ...newMsg, id: newMsg.messageId || newMsg.id || newMsg.clientTempId };
            return updated;
          }
        }

        return [
          ...prev,
          {
            id: newMsg.messageId || newMsg.id || `msg_${Date.now()}`,
            senderId: newMsg.senderId,
            senderName: newMsg.senderName || 'Partner',
            content: newMsg.text || newMsg.content || newMsg.message,
            timestamp: newMsg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isOffer: newMsg.isOffer || false,
            offerAmount: newMsg.offerAmount || null,
            read: false,
          },
        ];
      });
    };

    const handleTypingEvent = ({ userId, isTyping: partnerIsTyping, conversationId: typingConvId, dealId: typingDealId }) => {
      const match = String(typingConvId) === String(conversationId) || String(typingDealId) === String(dealId);
      if (match) {
        setTypingPartner(partnerIsTyping ? userId : null);
      }
    };

    socket.on('chat:message_received', handleIncomingMessage);
    socket.on('message_received', handleIncomingMessage);
    socket.on('chat:typing', handleTypingEvent);
    socket.on('user_typing', handleTypingEvent);

    return () => {
      socket.off('chat:message_received', handleIncomingMessage);
      socket.off('message_received', handleIncomingMessage);
      socket.off('chat:typing', handleTypingEvent);
      socket.off('user_typing', handleTypingEvent);
    };
  }, [socket, conversationId, dealId]);

  // Send message with Optimistic UI & Error Rollback
  const sendMessage = async (text, options = {}) => {
    const content = (text || '').trim();
    if (!content && options.offerAmount === undefined) return;

    const tempId = `temp_${Date.now()}`;
    const optimisticMessage = {
      id: tempId,
      senderId: 'me',
      senderName: 'You',
      content: content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isPending: true,
      isOffer: Boolean(options.isOffer || options.offerAmount),
      offerAmount: options.offerAmount || null,
      read: false,
    };

    // 1. Optimistic insertion
    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      // 2. Transmit via Socket.io (with REST fallback)
      let serverMsg = null;
      if (isConnected) {
        serverMsg = await socketSendMessage({
          conversationId,
          dealId,
          text: content,
          receiverId: options.receiverId || null,
          offerAmount: options.offerAmount || null,
          isOffer: options.isOffer || false,
          clientTempId: tempId,
        });
      } else {
        const res = await chatService.sendMessage(conversationId, {
          message: content,
          receiverId: options.receiverId,
        });
        serverMsg = res.data || res;
      }

      // 3. Confirm optimistic message with server data
      setMessages((prev) =>
        prev.map((m) =>
          m.id === tempId
            ? {
                ...m,
                id: serverMsg?.id || serverMsg?.messageId || tempId,
                isPending: false,
              }
            : m
        )
      );
      return serverMsg;
    } catch (err) {
      console.error('❌ Failed to deliver message:', err.message);
      // Rollback optimistic message on rejection
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      throw err;
    }
  };

  // Typing indicator trigger
  const handleTyping = (typing = true) => {
    setIsTyping(typing);
    sendTyping(dealId, conversationId, typing);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (typing) {
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        sendTyping(dealId, conversationId, false);
      }, 3000);
    }
  };

  return {
    messages,
    loading,
    typingPartner,
    isTyping,
    sendMessage,
    handleTyping,
    refresh: fetchMessages,
  };
};

export default useLiveChat;
