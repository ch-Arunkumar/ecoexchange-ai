const buyerRequestService = require('../services/buyerRequestService');

class BuyerRequestController {
  async createRequest(req, res, next) {
    try {
      const requestData = await buyerRequestService.createRequest(req.user, req.body);
      res.status(201).json({
        status: 'success',
        message: 'Buyer request submitted successfully',
        data: requestData,
      });
    } catch (error) {
      res.status(400).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async getAllRequests(req, res, next) {
    try {
      const requests = await buyerRequestService.getAllRequests();
      res.status(200).json({
        status: 'success',
        data: requests,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getMyRequests(req, res, next) {
    try {
      const requests = await buyerRequestService.getBuyerRequests(req.user.id);
      res.status(200).json({
        status: 'success',
        data: requests,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getCompanyIncomingRequests(req, res, next) {
    try {
      const requests = await buyerRequestService.getManufacturerIncomingRequests(req.user.id);
      res.status(200).json({
        status: 'success',
        data: requests,
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getRequestById(req, res, next) {
    try {
      const requestData = await buyerRequestService.getRequestById(req.params.id);
      res.status(200).json({
        status: 'success',
        data: requestData,
      });
    } catch (error) {
      res.status(404).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async updateRequest(req, res, next) {
    try {
      const updated = await buyerRequestService.updateFullRequest(req.params.id, req.user, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Buyer requirement updated successfully',
        data: updated,
      });
    } catch (error) {
      const statusCode = error.status || 400;
      res.status(statusCode).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async updateStatus(req, res, next) {
    try {
      const updated = await buyerRequestService.updateRequestStatus(req.params.id, req.user, req.body);
      res.status(200).json({
        status: 'success',
        message: `Request status updated to ${updated.status}`,
        data: updated,
      });
    } catch (error) {
      const statusCode = error.status || 400;
      res.status(statusCode).json({
        status: 'fail',
        message: error.message,
      });
    }
  }

  async deleteRequest(req, res, next) {
    try {
      const result = await buyerRequestService.deleteRequest(req.params.id, req.user);
      res.status(200).json({
        status: 'success',
        message: result.message,
      });
    } catch (error) {
      const statusCode = error.status || 400;
      res.status(statusCode).json({
        status: 'fail',
        message: error.message,
      });
    }
  }
}

module.exports = new BuyerRequestController();
