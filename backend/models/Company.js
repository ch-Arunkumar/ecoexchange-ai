// Company Model Schema
module.exports = {
  tableName: 'companies',
  attributes: [
    'id', 'company_name', 'industry', 'gst_number', 'business_license',
    'address', 'city', 'state', 'country', 'latitude', 'longitude',
    'website', 'description', 'verification_status', 'created_at', 'updated_at'
  ]
};
