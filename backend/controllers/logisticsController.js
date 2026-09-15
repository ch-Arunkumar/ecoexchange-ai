const routeOptimizationService = require('../services/routeOptimizationService');

class LogisticsController {
  async getShipments(req, res) {
    try {
      const data = routeOptimizationService.getShipments();
      res.status(200).json({ status: 'success', data });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async optimizeRoute(req, res) {
    try {
      const { origin, destination, weight } = req.body;
      const route = routeOptimizationService.optimizeRoute(origin, destination, weight);
      res.status(200).json({ status: 'success', data: route });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async schedulePickup(req, res) {
    res.status(201).json({
      status: 'success',
      message: 'Logistics pickup schedule created successfully!',
      data: {
        shipmentId: `TRK-EXP-${Date.now()}`,
        status: 'Scheduled',
        pickupDate: req.body.pickupDate || '2026-08-15',
      },
    });
  }

  async updateStatus(req, res) {
    res.status(200).json({
      status: 'success',
      message: `Shipment status updated to ${req.body.status}`,
    });
  }
}

module.exports = new LogisticsController();
