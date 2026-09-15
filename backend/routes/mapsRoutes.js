const express = require('express');
const router = express.Router();
const mapsController = require('../controllers/mapsController');
const authenticate = require('../middleware/authenticate');

router.get('/status', mapsController.getStatus);
router.post('/distance', authenticate, mapsController.calculateDistance);
router.get('/geocode', authenticate, mapsController.geocode);
router.get('/reverse-geocode', authenticate, mapsController.reverseGeocode);
router.get('/search', authenticate, mapsController.searchPlaces);

module.exports = router;

