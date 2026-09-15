// Message Model Schema
module.exports = {
  tableName: 'messages',
  attributes: [
    'id', 'conversation_id', 'sender_id', 'receiver_id', 'message',
    'attachment', 'is_read', 'created_at'
  ]
};
