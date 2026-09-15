// ActivityLog Model Schema
module.exports = {
  tableName: 'activity_logs',
  attributes: ['id', 'user_id', 'action', 'ip_address', 'user_agent', 'created_at']
};
