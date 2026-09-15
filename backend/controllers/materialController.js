const materialService = require('../services/materialService');
const imageVerificationService = require('../services/imageVerificationService');

class MaterialController {
  async verifyImage(req, res) {
    try {
      console.log('🔍 [Image Verification] Request received for material:', req.body.materialType);
      const result = await imageVerificationService.verifyMaterialImage(req.body);
      console.log('✔ [Image Verification] Result:', result.verificationStatus || result.verification_status, `(${result.detectedMaterial || result.detected_material})`);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      console.error('❌ [Image Verification] Error:', err.message);
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async verifyListing(req, res) {
    try {
      const result = await materialService.verifyListingImage(req.params.id, req.user, req.body);
      res.status(200).json({
        status: 'success',
        message: 'Material image verified successfully',
        data: result,
      });
    } catch (err) {
      const statusCode = err.status || 400;
      res.status(statusCode).json({ status: 'fail', message: err.message });
    }
  }

  async getVerification(req, res) {
    try {
      const result = await materialService.getVerificationDetails(req.params.id);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      res.status(404).json({ status: 'fail', message: err.message });
    }
  }

  async createMaterial(req, res) {
    try {
      const material = await materialService.createMaterial(req.user, req.body);
      res.status(201).json({
        status: 'success',
        message: 'Material listed successfully',
        data: material,
      });
    } catch (err) {
      res.status(400).json({ status: 'fail', message: err.message });
    }
  }

  async getAllMaterials(req, res) {
    try {
      const materials = await materialService.getAllMaterials(req.query);
      res.status(200).json({ status: 'success', data: materials });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async getMaterialById(req, res) {
    try {
      const material = await materialService.getMaterialById(req.params.id);
      res.status(200).json({ status: 'success', data: material });
    } catch (err) {
      res.status(404).json({ status: 'fail', message: err.message });
    }
  }

  async getMyListings(req, res) {
    try {
      const materials = await materialService.getMyListings(req.user);
      res.status(200).json({ status: 'success', data: materials });
    } catch (err) {
      res.status(500).json({ status: 'error', message: err.message });
    }
  }

  async updateMaterial(req, res) {
    try {
      const material = await materialService.updateMaterial(req.params.id, req.body, req.user);
      res.status(200).json({ status: 'success', message: 'Material updated', data: material });
    } catch (err) {
      const statusCode = err.status || 400;
      res.status(statusCode).json({ status: 'fail', message: err.message });
    }
  }

  async updateStatus(req, res) {
    try {
      const material = await materialService.updateMaterial(req.params.id, { status: req.body.status }, req.user);
      res.status(200).json({ status: 'success', message: 'Material status updated', data: material });
    } catch (err) {
      const statusCode = err.status || 400;
      res.status(statusCode).json({ status: 'fail', message: err.message });
    }
  }

  async updateLocation(req, res) {
    try {
      const { latitude, longitude, locationAddress, city, locationSource } = req.body;
      const material = await materialService.updateMaterial(
        req.params.id,
        {
          latitude,
          longitude,
          city,
          location_address: locationAddress,
          location_source: locationSource || 'MAP_SELECTION',
        },
        req.user
      );
      res.status(200).json({
        status: 'success',
        message: 'Material pickup location updated successfully',
        data: material,
      });
    } catch (err) {
      const statusCode = err.status || 400;
      res.status(statusCode).json({ status: 'fail', message: err.message });
    }
  }

  async deleteMaterial(req, res) {
    try {
      const result = await materialService.deleteMaterial(req.params.id, req.user);
      res.status(200).json({ status: 'success', data: result });
    } catch (err) {
      const statusCode = err.status || 400;
      res.status(statusCode).json({ status: 'fail', message: err.message });
    }
  }
}

module.exports = new MaterialController();

