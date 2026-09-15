const { supabase } = require('../config/postgres');

class AuditService {
  async log({ userId, action, ipAddress, userAgent }) {
    if (!supabase || !action) return null;

    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .insert({
          user_id: userId || null,
          action,
          ip_address: ipAddress || '127.0.0.1',
          user_agent: userAgent || 'System/API',
        })
        .select('*')
        .single();

      if (error) {
        console.warn('⚠️ Audit log insert notice:', error.message);
        return null;
      }
      return data;
    } catch (err) {
      console.warn('⚠️ AuditService exception:', err.message);
      return null;
    }
  }

  async getRecentLogs(limit = 20) {
    if (!supabase) return [];

    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select(`
          id,
          action,
          ip_address,
          created_at,
          user:users!activity_logs_user_id_fkey (id, full_name, email, role:roles!users_role_id_fkey(name))
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error || !data) return [];

      return data.map((log) => ({
        id: `LOG-${log.id}`,
        action: log.action,
        admin: log.user?.full_name || log.user?.email || 'Platform System',
        role: log.user?.role?.name || 'Administrator',
        ip: log.ip_address,
        time: new Date(log.created_at).toLocaleString(),
        created_at: log.created_at,
      }));
    } catch (err) {
      console.warn('⚠️ Failed to fetch activity logs:', err.message);
      return [];
    }
  }
}

module.exports = new AuditService();
