const { body, param } = require('express-validator');

const validateCreateDeal = [
  body('buyerRequestId').optional(),
  body('materialId').notEmpty().withMessage('Material ID is required'),
  body('quantity').isNumeric().withMessage('Quantity must be a positive number'),
  body('price').isNumeric().withMessage('Price must be a positive number'),
];

const validateUpdateStatus = [
  param('id').notEmpty().withMessage('Deal ID is required'),
  body('status')
    .notEmpty()
    .isIn([
      'ACCEPTED',
      'Accepted',
      'DEAL_CONFIRMED',
      'Deal Confirmed',
      'LOGISTICS_PENDING',
      'Logistics Pending',
      'PICKUP_SCHEDULED',
      'Pickup Scheduled',
      'MATERIAL_COLLECTED',
      'Material Collected',
      'COMPLETED',
      'Completed',
      'CANCELLED',
      'Cancelled',
      'Pending',
      'Confirmed',
      'Active',
      'Ready For Pickup',
      'Ready for Pickup',
      'Picked Up',
      'Delivered',
      'In Transit',
    ])
    .withMessage('Invalid deal status'),
];

const validateUpdateShipment = [
  param('id').notEmpty().withMessage('Deal ID is required'),
  body('shipmentStatus')
    .notEmpty()
    .withMessage('Shipment status is required'),
];

const validateUpdatePayment = [
  param('id').notEmpty().withMessage('Deal ID is required'),
  body('paymentStatus')
    .notEmpty()
    .isIn(['Pending', 'Processing', 'Paid', 'Refunded', 'Cancelled'])
    .withMessage('Invalid payment status'),
];

module.exports = {
  validateCreateDeal,
  validateUpdateStatus,
  validateUpdateShipment,
  validateUpdatePayment,
};
