// User Model Schema & Helper
module.exports = {
  tableName: 'users',
  attributes: [
    'id', 'uuid', 'full_name', 'email', 'phone', 'password_hash', 
    'role_id', 'company_id', 'profile_image', 'is_verified', 'is_active', 
    'created_at', 'updated_at'
  ]
};
