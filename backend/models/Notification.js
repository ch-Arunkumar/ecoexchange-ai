// Notification Model Schema
module.exports = {
  tableName: 'notifications',
  attributes: [
    'id', 'user_id', 'title', 'description', 'type', 'priority', 'is_read', 'created_at'
  ]
};
