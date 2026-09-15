const { supabase } = require('../config/postgres');
const { broadcastChatMessage } = require('../socket/socketEvents');
const notificationService = require('./notificationService');

class ChatService {
  async verifyParticipant(conversationId, userId) {
    if (!supabase) return true;
    let query = supabase.from('conversations').select('id, user1_id, user2_id');
    if (!isNaN(Number(conversationId))) {
      query = query.eq('id', Number(conversationId));
    } else {
      query = query.eq('id', conversationId);
    }
    const { data: conv, error } = await query.maybeSingle();

    if (error || !conv) {
      const err = new Error('Conversation not found');
      err.status = 404;
      throw err;
    }

    if (String(conv.user1_id) !== String(userId) && String(conv.user2_id) !== String(userId)) {
      const err = new Error('Access denied. You are not a participant in this conversation.');
      err.status = 403;
      throw err;
    }

    return conv;
  }

  async getConversations(userId) {
    if (!supabase) return [];

    try {
      const { data: convs, error } = await supabase
        .from('conversations')
        .select(`
          id,
          created_at,
          updated_at,
          user1_id,
          user2_id,
          u1:users!conversations_user1_id_fkey (
            id, full_name, email,
            role:roles!users_role_id_fkey (name),
            company:companies!users_company_id_fkey (company_name, city)
          ),
          u2:users!conversations_user2_id_fkey (
            id, full_name, email,
            role:roles!users_role_id_fkey (name),
            company:companies!users_company_id_fkey (company_name, city)
          )
        `)
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      if (!convs || convs.length === 0) {
        return [];
      }

      // Fetch latest messages and unread counts for all conversations in one batch
      const convIds = convs.map((c) => c.id);
      const lastMessagesMap = new Map();
      const unreadMap = new Map();

      if (convIds.length > 0) {
        const { data: allMsgs } = await supabase
          .from('messages')
          .select('id, conversation_id, sender_id, receiver_id, message, is_read, created_at')
          .in('conversation_id', convIds)
          .order('created_at', { ascending: true });

        (allMsgs || []).forEach((m) => {
          lastMessagesMap.set(m.conversation_id, m);
          if (String(m.receiver_id) === String(userId) && !m.is_read) {
            unreadMap.set(m.conversation_id, (unreadMap.get(m.conversation_id) || 0) + 1);
          }
        });
      }

      return convs.map((row) => {
        const isUser1 = String(row.user1_id) === String(userId);
        const otherUser = isUser1 ? row.u2 : row.u1;
        const otherName = otherUser?.full_name || otherUser?.email || 'Trading Partner';
        const rawComp = otherUser?.company;
        const otherCompany = Array.isArray(rawComp) ? rawComp[0]?.company_name : rawComp?.company_name || 'Enterprise Partner';
        const otherId = isUser1 ? row.user2_id : row.user1_id;
        const rawRole = otherUser?.role;
        const otherRole = Array.isArray(rawRole) ? rawRole[0]?.name : rawRole?.name || 'Enterprise Partner';

        const lastMsg = lastMessagesMap.get(row.id);
        const unreadCount = unreadMap.get(row.id) || 0;
        const msgTime = lastMsg?.created_at
          ? new Date(lastMsg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : new Date(row.updated_at || row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        let otherStatus = 'offline';
        try {
          const { isUserOnline } = require('../socket/socketServer');
          if (isUserOnline && isUserOnline(otherId)) {
            otherStatus = 'online';
          }
        } catch (e) {}

        return {
          id: row.id.toString(),
          buyerName: otherName,
          company: otherCompany,
          participant: {
            id: otherId,
            name: otherName,
            company: otherCompany,
            role: otherRole,
            status: otherStatus,
          },
          dealId: row.deal_id || null,
          lastMessage: lastMsg?.message || 'No messages yet',
          timestamp: msgTime,
          unreadCount: unreadCount,
        };
      });
    } catch (err) {

      console.warn('⚠️ Supabase Chat Fetch Exception:', err.message);
      return [];
    }
  }

  async createOrGetConversation(userId, targetUserId) {
    if (!supabase) return '1';

    try {
      const u1 = parseInt(userId, 10);
      const u2 = parseInt(targetUserId, 10);

      // Query conversations involving u1
      const { data: convs } = await supabase
        .from('conversations')
        .select('id, user1_id, user2_id')
        .or(`user1_id.eq.${u1},user2_id.eq.${u1}`);

      const matched = (convs || []).find(
        (c) =>
          (String(c.user1_id) === String(u1) && String(c.user2_id) === String(u2)) ||
          (String(c.user1_id) === String(u2) && String(c.user2_id) === String(u1))
      );

      if (matched) {
        return matched.id.toString();
      }

      const { data: created, error } = await supabase
        .from('conversations')
        .insert({
          user1_id: u1,
          user2_id: u2,
        })
        .select('id')
        .single();

      if (error) throw error;
      return created.id.toString();
    } catch (err) {
      console.warn('⚠️ Supabase Conversation Creation Error:', err.message);
      throw err;
    }
  }

  async getMessages(conversationId, userId) {
    await this.verifyParticipant(conversationId, userId);

    if (!supabase) return [];

    const numConvId = !isNaN(Number(conversationId)) ? Number(conversationId) : conversationId;

    try {
      const { data: msgs, error } = await supabase
        .from('messages')
        .select(`
          id,
          sender_id,
          receiver_id,
          message,
          is_read,
          created_at,
          sender:users!messages_sender_id_fkey (id, full_name, email)
        `)
        .eq('conversation_id', numConvId)
        .order('created_at', { ascending: true });

      if (error || !msgs) {
        const { data: simpleMsgs } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', numConvId)
          .order('created_at', { ascending: true });

        return (simpleMsgs || []).map((m) => ({
          id: m.id.toString(),
          senderId: m.sender_id,
          senderName: String(m.sender_id) === String(userId) ? 'You' : 'Partner',
          type: 'text',
          content: m.message,
          timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: m.is_read,
        }));
      }

      // Mark unread messages as read when recipient opens conversation
      try {
        await supabase
          .from('messages')
          .update({ is_read: true })
          .eq('conversation_id', numConvId)
          .eq('receiver_id', userId);
      } catch (rErr) {}

      return msgs.map((m) => ({
        id: m.id.toString(),
        senderId: m.sender_id,
        senderName: String(m.sender_id) === String(userId) ? 'You' : (m.sender?.full_name || m.sender?.email || 'Partner'),
        type: 'text',
        content: m.message,
        timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: m.is_read,
        isEdited: !!m.is_edited,
      }));
    } catch (err) {
      if (err.status) throw err;
      return [];
    }
  }

  async sendMessage(conversationId, senderUser, { message, receiverId }) {
    const conv = await this.verifyParticipant(conversationId, senderUser.id);
    const targetReceiverId = receiverId || (String(conv.user1_id) === String(senderUser.id) ? conv.user2_id : conv.user1_id);
    const numConvId = !isNaN(Number(conversationId)) ? Number(conversationId) : conversationId;

    const formattedMsg = {
      id: `msg_${Date.now()}`,
      senderId: senderUser.id,
      senderName: senderUser.fullName || senderUser.email || 'You',
      type: 'text',
      content: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      isEdited: false,
    };

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('messages')
          .insert({
            conversation_id: numConvId,
            sender_id: senderUser.id,
            receiver_id: targetReceiverId,
            message: message,
            is_read: false,
          })
          .select('*')
          .single();

        if (!error && data) {
          formattedMsg.id = data.id.toString();
          await supabase
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', numConvId);
        }
      } catch (err) {
        console.warn('⚠️ Supabase Message Save Warning:', err.message);
      }
    }

    // Persist real-time Notification for the recipient
    if (targetReceiverId) {
      try {
        await notificationService.createNotification({
          userId: targetReceiverId,
          title: 'New Message Received',
          description: `${senderUser.fullName || senderUser.email || 'Partner'}: "${message.slice(0, 50)}${message.length > 50 ? '...' : ''}"`,
          type: 'MESSAGE_RECEIVED',
          priority: 'Normal',
        });
      } catch (nErr) {}
    }

    // Emit through Socket.IO
    broadcastChatMessage(conversationId.toString(), formattedMsg, targetReceiverId);
    return formattedMsg;
  }

  async updateMessage(messageId, userId, newContent) {
    if (supabase) {
      try {
        const { data: existingMsg } = await supabase
          .from('messages')
          .select('*')
          .eq('id', messageId)
          .single();

        if (existingMsg && String(existingMsg.sender_id) !== String(userId)) {
          const err = new Error('You can only edit your own messages');
          err.status = 403;
          throw err;
        }

        const { error } = await supabase
          .from('messages')
          .update({ message: newContent, is_edited: true })
          .eq('id', messageId);

        if (error) {
          await supabase
            .from('messages')
            .update({ message: newContent })
            .eq('id', messageId);
        }
      } catch (err) {
        if (err.status) throw err;
        console.warn('⚠️ Supabase Update Message Exception:', err.message);
      }
    }

    return {
      id: messageId.toString(),
      content: newContent,
      isEdited: true,
      updatedAt: new Date().toISOString(),
    };
  }

  async deleteMessage(messageId, userId) {
    if (supabase) {
      try {
        const { data: existingMsg } = await supabase
          .from('messages')
          .select('*')
          .eq('id', messageId)
          .single();

        if (existingMsg && String(existingMsg.sender_id) !== String(userId)) {
          const err = new Error('You can only delete your own messages');
          err.status = 403;
          throw err;
        }

        await supabase
          .from('messages')
          .delete()
          .eq('id', messageId);
      } catch (err) {
        if (err.status) throw err;
        console.warn('⚠️ Supabase Delete Message Exception:', err.message);
      }
    }

    return {
      id: messageId.toString(),
      deleted: true,
    };
  }
}

module.exports = new ChatService();
