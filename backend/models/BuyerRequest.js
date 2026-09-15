// BuyerRequest Model Schema
module.exports = {
  tableName: 'buyer_requests',
  attributes: [
    'id', 'buyer_company_id', 'title', 'category_id', 'required_quantity',
    'unit', 'target_price', 'status', 'description', 'created_at', 'updated_at'
  ]
};
