const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const paymentController = require('../controllers/paymentController');
const authenticate = require('../middleware/authenticate');

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'fail',
    message: 'Payment action rate limit exceeded. Please wait a few minutes before trying again.',
  },
});

// All payment endpoints are protected with authentication
router.use(authenticate);

// 1. Core Direct Payment Workflow
router.post('/select-method', paymentLimiter, paymentController.selectPaymentMethod);
router.post('/claim', paymentLimiter, paymentController.claimPayment);
router.post('/confirm', paymentLimiter, paymentController.confirmPayment);
router.post('/reject', paymentLimiter, paymentController.rejectPayment);
router.get('/deal/:dealId', paymentController.getDealPayment);

// 2. Overview & Transaction Records
router.get('/overview', paymentController.getOverview);
router.get('/transactions', paymentController.getTransactions);
router.get('/settlements', paymentController.getSettlements);

// 3. Payment Disputes
router.post('/disputes', paymentController.createDispute);
router.get('/disputes', paymentController.getDisputes);

// 4. Pickup Lifecycle & Handover OTP Verification
router.post('/pickup/otp/generate', paymentController.generatePickupOTP);
router.post('/pickup/vehicle-arrival', paymentController.confirmVehicleArrival);
router.post('/pickup/material-loaded', paymentController.confirmMaterialLoaded);
router.post('/pickup/otp/verify', paymentController.verifyPickupOTP);

module.exports = router;
