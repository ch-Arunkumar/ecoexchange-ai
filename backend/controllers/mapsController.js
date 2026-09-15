const mapsService = require('../services/mapsService');

class MapsController {
  async getStatus(req, res) {
    try {
      const status = mapsService.getStatus();
      res.status(200).json({ status: 'success', data: status });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async calculateDistance(req, res) {
    try {
      const { origin, destination, originCoords, destinationCoords } = req.body;
      const result = await mapsService.calculateDistance(origin, destination, originCoords, destinationCoords);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async geocode(req, res) {
    try {
      const address = req.query.address || req.body.address;
      if (!address) {
        return res.status(400).json({ status: 'error', message: 'Address query parameter is required' });
      }
      const result = await mapsService.geocode(address);
      if (!result) {
        return res.status(404).json({ status: 'error', message: 'Location could not be geocoded' });
      }
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async reverseGeocode(req, res) {
    try {
      const lat = req.query.lat || req.body.lat || req.query.latitude || req.body.latitude;
      const lng = req.query.lng || req.body.lng || req.query.longitude || req.body.longitude;

      if (lat === undefined || lng === undefined) {
        return res.status(400).json({ status: 'error', message: 'Latitude and Longitude query parameters are required' });
      }

      const result = await mapsService.reverseGeocode(lat, lng);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(400).json({ status: 'error', message: err.message });
    }
  }

  async searchPlaces(req, res) {
    try {
      const query = req.query.q || req.query.query || req.query.address || '';
      if (!query || !query.trim()) {
        return res.status(200).json({ status: 'success', data: [] });
      }
      const results = await mapsService.searchPlaces(query);
      res.status(200).json({ status: 'success', data: results });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }
}

module.exports = new MapsController();

