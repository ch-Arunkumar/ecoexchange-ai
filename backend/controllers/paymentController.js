const paymentService = require('../services/paymentService');
const pickupConfirmationService = require('../services/pickupConfirmationService');

class PaymentController {
  // POST /api/v1/payments/select-method
  async selectPaymentMethod(req, res) {
    try {
      const { dealId, paymentMethod } = req.body;
      if (!dealId || !paymentMethod) {
        return res.status(400).json({ status: 'fail', message: 'dealId and paymentMethod are required.' });
      }
      const data = await paymentService.selectPaymentMethod(dealId, paymentMethod, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  // POST /api/v1/payments/claim
  async claimPayment(req, res) {
    try {
      const { dealId, reference, notes } = req.body;
      if (!dealId || !reference) {
        return res.status(400).json({ status: 'fail', message: 'dealId and transaction reference are required.' });
      }
      const data = await paymentService.claimPayment(dealId, { reference, notes }, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  // POST /api/v1/payments/confirm
  async confirmPayment(req, res) {
    try {
      const { dealId } = req.body;
      if (!dealId) {
        return res.status(400).json({ status: 'fail', message: 'dealId is required.' });
      }
      const data = await paymentService.confirmPaymentReceived(dealId, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  // POST /api/v1/payments/reject
  async rejectPayment(req, res) {
    try {
      const { dealId, reason } = req.body;
      if (!dealId) {
        return res.status(400).json({ status: 'fail', message: 'dealId is required.' });
      }
      const data = await paymentService.rejectPayment(dealId, { reason }, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  // GET /api/v1/payments/deal/:dealId
  async getDealPayment(req, res) {
    try {
      const data = await paymentService.getDealPayment(req.params.dealId, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 404).json({ status: 'fail', message: err.message });
    }
  }

  // GET /api/v1/payments/overview
  async getOverview(req, res) {
    try {
      const data = await paymentService.getOverview(req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  // GET /api/v1/payments/transactions
  async getTransactions(req, res) {
    try {
      const data = await paymentService.getTransactions(req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  // GET /api/v1/payments/settlements
  async getSettlements(req, res) {
    try {
      const data = await paymentService.getSettlements(req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  // POST /api/v1/payments/disputes
  async createDispute(req, res) {
    try {
      const { dealId, reason, description, evidenceUrls } = req.body;
      if (!dealId || !reason || !description) {
        return res.status(400).json({ status: 'fail', message: 'dealId, reason, and description are required.' });
      }
      const data = await paymentService.createDispute(dealId, { reason, description, evidenceUrls }, req.user);
      res.status(201).json({ status: 'success', message: 'Dispute submitted successfully.', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  // GET /api/v1/payments/disputes
  async getDisputes(req, res) {
    try {
      const data = await paymentService.getDisputes(req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  // Pickup Lifecycle & OTP Verification
  async generatePickupOTP(req, res) {
    try {
      const { dealId } = req.body;
      if (!dealId) return res.status(400).json({ status: 'fail', message: 'dealId is required.' });
      const data = await pickupConfirmationService.generatePickupOTP(dealId, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  async confirmVehicleArrival(req, res) {
    try {
      const { dealId } = req.body;
      if (!dealId) return res.status(400).json({ status: 'fail', message: 'dealId is required.' });
      const data = await pickupConfirmationService.confirmVehicleArrival(dealId, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  async confirmMaterialLoaded(req, res) {
    try {
      const { dealId } = req.body;
      if (!dealId) return res.status(400).json({ status: 'fail', message: 'dealId is required.' });
      const data = await pickupConfirmationService.confirmMaterialLoaded(dealId, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }

  async verifyPickupOTP(req, res) {
    try {
      const { dealId, otp } = req.body;
      if (!dealId || !otp) return res.status(400).json({ status: 'fail', message: 'dealId and otp are required.' });
      const data = await pickupConfirmationService.verifyPickupOTP(dealId, otp, req.user);
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(err.status || 400).json({ status: 'fail', message: err.message });
    }
  }
}

module.exports = new PaymentController();
