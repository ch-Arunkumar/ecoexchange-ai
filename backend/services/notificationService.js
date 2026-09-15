const { supabase } = require('../config/postgres');
const { sendNotificationToUser } = require('../socket/socketEvents');

class NotificationService {
  /**
   * Fetch authenticated user notifications with strict foreign-key and ownership validation
   */
  async getNotifications(userId) {
    if (!supabase || !userId) return { unreadCount: 0, list: [] };

    try {
      const { data: notifs, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', Number(userId))
        .order('created_at', { ascending: false });

      if (error || !notifs || notifs.length === 0) {
        return { unreadCount: 0, list: [] };
      }

      // Fetch user profile to verify company associations
      let userCompId = null;
      try {
        const { data: u } = await supabase.from('users').select('id, company_id, role_id').eq('id', Number(userId)).single();
        userCompId = u?.company_id || null;
      } catch (e) {}

      // Fetch all legitimate active deals for cross-referencing
      const { data: activeDeals } = await supabase
        .from('deals')
        .select('id, deal_number, buyer_id, buyer_company, seller_company');

      const dealIdMap = new Map((activeDeals || []).map((d) => [Number(d.id), d]));
      const dealNumberMap = new Map((activeDeals || []).map((d) => [String(d.deal_number), d]));

      const validList = [];
      const orphanIdsToDelete = [];
      const seenSignatures = new Set();

      for (const n of notifs) {
        // 1. Deduplication check: Never show duplicate notifications with identical title & text
        const signature = `${n.title}::${n.description}`;
        if (seenSignatures.has(signature)) {
          orphanIdsToDelete.push(n.id);
          continue;
        }

        // 2. Foreign-Key Validation for Deal-related notifications
        const desc = String(n.description || '');
        const title = String(n.title || '');
        const typeStr = String(n.type || 'SYSTEM').toUpperCase();

        const isDealRelated =
          typeStr.includes('DEAL') ||
          typeStr.includes('PAYMENT') ||
          typeStr.includes('PICKUP') ||
          title.includes('Deal') ||
          title.includes('Payment') ||
          title.includes('Pickup') ||
          desc.includes('Deal #') ||
          desc.includes('DEAL-');

        if (isDealRelated) {
          // Extract Deal identifier
          const matchDeal =
            desc.match(/Deal #([A-Za-z0-9\-_]+)/i) ||
            desc.match(/DEAL-[A-Za-z0-9\-_]+/i) ||
            title.match(/Deal #([A-Za-z0-9\-_]+)/i);

          if (matchDeal) {
            const rawRef = matchDeal[1] || matchDeal[0];
            const isNum = !isNaN(Number(rawRef));
            const realDeal = (isNum && dealIdMap.has(Number(rawRef)))
              ? dealIdMap.get(Number(rawRef))
              : dealNumberMap.get(rawRef);

            // If the referenced deal does NOT exist in the database, it's an orphaned test notification
            if (!realDeal) {
              orphanIdsToDelete.push(n.id);
              continue;
            }

            // Verify the user is actually a participant (Buyer or Seller) in this deal
            const isBuyer = String(realDeal.buyer_id) === String(userId) || (userCompId && Number(realDeal.buyer_company) === Number(userCompId));
            const isSeller = userCompId && Number(realDeal.seller_company) === Number(userCompId);

            if (!isBuyer && !isSeller) {
              orphanIdsToDelete.push(n.id);
              continue;
            }
          }
        }

        seenSignatures.add(signature);
        validList.push(n);
      }

      // Auto-purge any discovered orphans asynchronously so DB stays clean
      if (orphanIdsToDelete.length > 0) {
        supabase
          .from('notifications')
          .delete()
          .in('id', orphanIdsToDelete)
          .then(() => {})
          .catch(() => {});
      }

      const unreadCount = validList.filter((n) => !n.is_read).length;

      return {
        unreadCount,
        list: validList.map((n) => {
          const typeStr = (n.type || 'SYSTEM').toUpperCase();
          let actionUrl = '/notifications';
          if (typeStr.includes('DEAL') || n.title?.includes('Deal') || n.title?.includes('Pickup') || n.title?.includes('Material')) {
            actionUrl = '/deals';
          } else if (typeStr.includes('REQUEST') || n.title?.includes('request')) {
            actionUrl = '/buyer/requests';
          } else if (typeStr.includes('MESSAGE')) {
            actionUrl = '/chat';
          }

          return {
            id: n.id.toString(),
            title: n.title,
            message: n.description,
            description: n.description,
            type: n.type || 'System Alert',
            unread: !n.is_read,
            is_read: n.is_read,
            priority: n.priority || 'Normal',
            timestamp: new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            createdAt: n.created_at,
            created_at: n.created_at,
            entityId: n.entity_id || null,
            entityType: n.entity_type || (typeStr.includes('DEAL') ? 'DEAL' : typeStr.includes('REQUEST') ? 'REQUEST' : 'GENERAL'),
            actionUrl,
          };
        }),
      };
    } catch (err) {
      console.warn('⚠️ Supabase Notification Fetch Warning:', err.message);
      return { unreadCount: 0, list: [] };
    }
  }

  async markAllRead(userId) {
    if (!supabase || !userId) return { unreadCount: 0, list: [] };

    try {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', Number(userId));

      return await this.getNotifications(userId);
    } catch (err) {
      return { unreadCount: 0, list: [] };
    }
  }

  async markRead(id, userId, isRead = true) {
    if (!supabase || !userId) return { unreadCount: 0, list: [] };

    try {
      // Prevent IDOR: only owner can mark as read
      const { data: existing } = await supabase
        .from('notifications')
        .select('id, user_id')
        .eq('id', id)
        .single();

      if (!existing || String(existing.user_id) !== String(userId)) {
        const err = new Error('Forbidden: You can only modify your own notifications.');
        err.status = 403;
        throw err;
      }

      await supabase
        .from('notifications')
        .update({ is_read: Boolean(isRead) })
        .eq('id', id)
        .eq('user_id', Number(userId));

      return await this.getNotifications(userId);
    } catch (err) {
      if (err.status) throw err;
      return { unreadCount: 0, list: [] };
    }
  }

  async clearAllRead(userId) {
    if (!supabase || !userId) return { unreadCount: 0, list: [] };

    try {
      await supabase
        .from('notifications')
        .delete()
        .eq('user_id', Number(userId))
        .eq('is_read', true);

      return await this.getNotifications(userId);
    } catch (err) {
      return { unreadCount: 0, list: [] };
    }
  }

  async deleteNotification(id, userId) {
    if (!supabase || !userId) return { unreadCount: 0, list: [] };

    try {
      // Prevent IDOR: only owner can delete
      const { data: existing } = await supabase
        .from('notifications')
        .select('id, user_id')
        .eq('id', id)
        .single();

      if (!existing || String(existing.user_id) !== String(userId)) {
        const err = new Error('Forbidden: You can only delete your own notifications.');
        err.status = 403;
        throw err;
      }

      await supabase
        .from('notifications')
        .delete()
        .eq('id', id)
        .eq('user_id', Number(userId));

      return await this.getNotifications(userId);
    } catch (err) {
      if (err.status) throw err;
      return { unreadCount: 0, list: [] };
    }
  }

  /**
   * Idempotent notification creator: prevents duplicate notifications
   */
  async createNotification(data) {
    const { userId, title, description, type, priority, entityId, entityType } = data;

    if (!supabase || !userId || !title) {
      return null;
    }

    try {
      // Idempotency check: Don't duplicate identical notifications created within the last 10 minutes
      const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const { data: existing } = await supabase
        .from('notifications')
        .select('id, user_id, title, description, created_at')
        .eq('user_id', Number(userId))
        .eq('title', title)
        .eq('description', description)
        .gte('created_at', tenMinsAgo)
        .limit(1);

      if (existing && existing.length > 0) {
        return {
          id: existing[0].id.toString(),
          title: existing[0].title,
          message: existing[0].description,
          description: existing[0].description,
          type: type || 'System Alert',
          unread: true,
          is_read: false,
          priority: priority || 'Normal',
        };
      }

      const { data: notif, error } = await supabase
        .from('notifications')
        .insert({
          user_id: Number(userId),
          title,
          description,
          type: type || 'System Alert',
          priority: priority || 'Medium',
          is_read: false,
        })
        .select('*')
        .single();

      if (error) {
        console.warn('⚠️ Supabase Notification insert error:', error.message);
        return null;
      }

      const formattedNotif = {
        id: notif.id.toString(),
        title: notif.title,
        message: notif.description,
        description: notif.description,
        type: notif.type,
        unread: true,
        is_read: false,
        priority: notif.priority,
        timestamp: 'Just now',
        createdAt: notif.created_at,
        created_at: notif.created_at,
        entityId: entityId || null,
        entityType: entityType || null,
        actionUrl: type?.includes('DEAL') || title?.includes('Deal') ? '/deals' : type?.includes('REQUEST') ? '/buyer/requests' : '/chat',
      };

      sendNotificationToUser(userId, formattedNotif);
      return formattedNotif;
    } catch (err) {
      console.warn('⚠️ Supabase Notification Create Warning:', err.message);
      return null;
    }
  }
}

module.exports = new NotificationService();
