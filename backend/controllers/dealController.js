const dealService = require('../services/dealService');

class DealController {
  async createDeal(req, res, next) {
    try {
      const deal = await dealService.createDeal({
        ...req.body,
        buyerId: req.user.id,
        buyerCompanyId: req.user.company_id || req.user.companyId,
      });
      res.status(201).json({
        status: 'success',
        message: 'Deal generated successfully',
        data: deal,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async getAllDeals(req, res, next) {
    try {
      const isAdmin = req.user.role === 'Admin' || req.user.role === 'Administrator';
      const deals = isAdmin
        ? await dealService.getAllDeals()
        : await dealService.getUserDeals(req.user);

      res.status(200).json({
        status: 'success',
        results: deals.length,
        data: deals,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getMyDeals(req, res, next) {
    try {
      const deals = await dealService.getUserDeals(req.user);
      res.status(200).json({
        status: 'success',
        results: deals.length,
        data: deals,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getDealById(req, res, next) {
    try {
      const deal = await dealService.getDealById(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        data: deal,
      });
    } catch (error) {
      res.status(error.status || 404).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async getLogistics(req, res, next) {
    try {
      const deal = await dealService.getDealById(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        data: deal.logistics || deal.vehicle_details,
      });
    } catch (error) {
      res.status(error.status || 404).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async schedulePickup(req, res, next) {
    try {
      const updated = await dealService.schedulePickup(req.params.id, req.body, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Pickup scheduled successfully with buyer vehicle details',
        data: updated,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async confirmPickup(req, res, next) {
    try {
      const updated = await dealService.confirmPickup(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Material pickup confirmed successfully by manufacturer',
        data: updated,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async completeDeal(req, res, next) {
    try {
      const updated = await dealService.completeDeal(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Deal completed successfully',
        data: updated,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async markReadyForPickup(req, res, next) {
    return this.confirmPickup(req, res, next);
  }

  async markMaterialReceived(req, res, next) {
    return this.completeDeal(req, res, next);
  }

  async updateStatus(req, res, next) {
    try {
      const updated = await dealService.updateDealStatus(req.params.id, req.body.status, req.user);
      res.status(200).json({
        status: 'success',
        message: `Deal status updated to ${updated.deal_status}`,
        data: updated,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async updateShipment(req, res, next) {
    try {
      const updated = await dealService.updateShipmentStatus(req.params.id, req.body.shipmentStatus, req.user);
      res.status(200).json({
        status: 'success',
        message: `Shipment status updated to ${updated.shipment_status}`,
        data: updated,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async updatePayment(req, res, next) {
    try {
      const updated = await dealService.updatePaymentStatus(req.params.id, req.body.paymentStatus, req.user);
      res.status(200).json({
        status: 'success',
        message: `Payment status updated to ${updated.payment_status}`,
        data: updated,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  // ==========================================
  // SPRINT 11: LIVE PICKUP TRACKING ENDPOINTS
  // ==========================================

  async getTracking(req, res, next) {
    try {
      const pickupTrackingService = require('../services/pickupTrackingService');
      const tracking = await pickupTrackingService.getTrackingState(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        data: tracking,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async startTracking(req, res, next) {
    try {
      const pickupTrackingService = require('../services/pickupTrackingService');
      const tracking = await pickupTrackingService.startTracking(req.params.id, req.user, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Live vehicle tracking started successfully',
        data: tracking,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async updateTrackingLocation(req, res, next) {
    try {
      const pickupTrackingService = require('../services/pickupTrackingService');
      const result = await pickupTrackingService.updateLocation(req.params.id, req.user, req.body);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async stopTracking(req, res, next) {
    try {
      const pickupTrackingService = require('../services/pickupTrackingService');
      const tracking = await pickupTrackingService.stopTracking(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        message: 'Live vehicle tracking stopped',
        data: tracking,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async getDealEsg(req, res, next) {
    try {
      const esgService = require('../services/esgService');
      const esgData = await esgService.getDealEsgCertificate(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        data: esgData,
      });
    } catch (error) {
      res.status(error.status || 400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }
}

module.exports = new DealController();

