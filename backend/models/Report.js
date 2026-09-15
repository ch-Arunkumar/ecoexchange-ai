// Report Model Schema
module.exports = {
  tableName: 'reports',
  attributes: [
    'id', 'reporter_id', 'target_type', 'target_id', 'reason',
    'status', 'created_at', 'resolved_at'
  ]
};
