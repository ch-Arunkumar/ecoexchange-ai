// Deal Model Schema
module.exports = {
  tableName: 'deals',
  attributes: [
    'id', 'buyer_company', 'seller_company', 'material_id', 'deal_status',
    'price', 'quantity', 'shipment_status', 'payment_status', 'carbon_saved', 'created_at'
  ]
};
