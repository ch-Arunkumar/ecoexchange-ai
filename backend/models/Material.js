// Material Model Schema
module.exports = {
  tableName: 'materials',
  attributes: [
    'id', 'company_id', 'title', 'description', 'category_id', 'category',
    'quantity', 'unit', 'quality_grade', 'price', 'availability', 'status',
    'latitude', 'longitude', 'carbon_saving', 'created_at', 'updated_at'
  ]
};
