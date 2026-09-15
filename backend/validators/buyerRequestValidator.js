const { body } = require('express-validator');

const validateCreateRequest = [
  body('materialId').optional().isInt().withMessage('Material ID must be an integer'),
  body('requestedQuantity').isNumeric().withMessage('Requested quantity must be a positive number'),
  body('offerPrice').isNumeric().withMessage('Offer price must be a positive number'),
  body('message').optional().isString().trim(),
  body('preferredPickupDate').optional().isString(),
];

const validateStatusUpdate = [
  body('status')
    .custom((val) => {
      const allowed = [
        'Pending', 'Accepted', 'Rejected', 'Counter Offered', 'Cancelled',
        'Deal Confirmed', 'Pickup Scheduled', 'Picked Up', 'Completed',
        'PENDING', 'ACCEPTED', 'REJECTED', 'DEAL_CONFIRMED', 'PICKUP_SCHEDULED', 'PICKED_UP', 'COMPLETED'
      ];
      if (!allowed.includes(val)) {
        throw new Error(`Invalid status: ${val}`);
      }
      return true;
    }),
  body('counterPrice').optional().isNumeric(),
  body('counterQuantity').optional().isNumeric(),
  body('responseMessage').optional().isString().trim(),
  body('pickupDate').optional().isString(),
  body('pickupTime').optional().isString(),
  body('pickupLocation').optional().isString(),
  body('vehicleDetails').optional().isString(),
];

module.exports = {
  validateCreateRequest,
  validateStatusUpdate,
};
