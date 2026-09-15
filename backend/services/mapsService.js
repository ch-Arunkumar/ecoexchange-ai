require('dotenv').config();
const matchingConfig = require('../config/matchingConfig');

class MapsService {
  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
  }

  get isConfigured() {
    return Boolean(this.apiKey && !this.apiKey.includes('your_google_maps') && this.apiKey.trim() !== '');
  }

  normalizeString(str) {
    if (!str) return '';
    return str.toString().trim().toLowerCase().replace(/\s+/g, ' ');
  }

  // Haversine formula to calculate spherical distance between two lat/lng pairs in km
  calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  // Geocode address to lat/lng using Google Maps API or offline city coordinates map
  async geocode(address) {
    if (!address) return null;

    const norm = this.normalizeString(address);

    // 1. Google Maps Geocoding API if configured
    if (this.isConfigured) {
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${this.apiKey}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data.status === 'OK' && data.results?.[0]?.geometry?.location) {
          const loc = data.results[0].geometry.location;
          return {
            lat: loc.lat,
            lng: loc.lng,
            formattedAddress: data.results[0].formatted_address,
            provider: 'Google Maps Geocoding API',
          };
        }
      } catch (err) {
        console.warn('⚠️ Google Maps Geocoding network notice:', err.message);
      }
    }

    // 2. OpenStreetMap / Nominatim fallback
    try {
      const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&addressdetails=1&limit=1`;
      const resp = await fetch(osmUrl, {
        headers: { 'User-Agent': 'EcoExchange-AI/1.0 (sustainability-platform)' },
      });
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        const addr = item.address || {};
        return {
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          formattedAddress: item.display_name,
          city: addr.city || addr.town || addr.village || addr.county || '',
          state: addr.state || '',
          country: addr.country || 'India',
          postalCode: addr.postcode || '',
          provider: 'OpenStreetMap Geocoding',
        };
      }
    } catch (osmErr) {
      // ignore osm network error
    }

    // 3. Offline fallback to city coordinates
    const matchedCity = Object.keys(matchingConfig.cityCoordinates).find((c) => norm.includes(c));
    if (matchedCity) {
      const coords = matchingConfig.cityCoordinates[matchedCity];
      return {
        lat: coords.lat,
        lng: coords.lng,
        formattedAddress: `${matchedCity.charAt(0).toUpperCase() + matchedCity.slice(1)}, India`,
        city: matchedCity.charAt(0).toUpperCase() + matchedCity.slice(1),
        state: 'Telangana',
        country: 'India',
        postalCode: '',
        provider: 'Offline Spatial Coordinate Matrix',
      };
    }

    return null;
  }

  // Reverse geocode (lat, lng) to human readable structured address
  async reverseGeocode(latitude, longitude) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      throw new Error('Invalid coordinates. Latitude must be between -90 and 90, Longitude between -180 and 180.');
    }

    // 1. Google Maps Reverse Geocoding API if configured
    if (this.isConfigured) {
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${this.apiKey}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data.status === 'OK' && data.results?.[0]) {
          const result = data.results[0];
          let city = '';
          let state = '';
          let country = 'India';
          let postalCode = '';

          (result.address_components || []).forEach((c) => {
            if (c.types.includes('locality')) city = c.long_name;
            if (c.types.includes('administrative_area_level_1')) state = c.long_name;
            if (c.types.includes('country')) country = c.long_name;
            if (c.types.includes('postal_code')) postalCode = c.long_name;
          });

          return {
            lat,
            lng,
            formattedAddress: result.formatted_address,
            city: city || 'Hyderabad',
            state: state || 'Telangana',
            country,
            postalCode,
            provider: 'Google Maps Geocoding API',
          };
        }
      } catch (err) {
        console.warn('⚠️ Google Maps reverse geocoding notice:', err.message);
      }
    }

    // 2. OpenStreetMap / Nominatim Reverse Geocoding
    try {
      const osmUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
      const resp = await fetch(osmUrl, {
        headers: { 'User-Agent': 'EcoExchange-AI/1.0 (sustainability-platform)' },
      });
      const data = await resp.json();
      if (data && data.display_name) {
        const addr = data.address || {};
        return {
          lat,
          lng,
          formattedAddress: data.display_name,
          city: addr.city || addr.town || addr.village || addr.suburb || addr.county || 'Industrial Zone',
          state: addr.state || 'Telangana',
          country: addr.country || 'India',
          postalCode: addr.postcode || '',
          provider: 'OpenStreetMap Reverse Geocoding',
        };
      }
    } catch (osmErr) {
      // ignore osm network error
    }

    // 3. Spatial Matrix Nearest City Resolution
    let nearestCity = 'Hyderabad';
    let minDistance = Infinity;

    for (const [cityName, coords] of Object.entries(matchingConfig.cityCoordinates)) {
      const dist = this.calculateHaversineDistance(lat, lng, coords.lat, coords.lng);
      if (dist < minDistance) {
        minDistance = dist;
        nearestCity = cityName;
      }
    }

    const capCity = nearestCity.charAt(0).toUpperCase() + nearestCity.slice(1);
    return {
      lat,
      lng,
      formattedAddress: `Industrial Warehouse Facility (${lat.toFixed(4)}, ${lng.toFixed(4)}), ${capCity}, India`,
      city: capCity,
      state: 'Telangana',
      country: 'India',
      postalCode: '',
      provider: 'Spatial Geometric Resolver',
    };
  }

  // Search Places / Autocomplete suggestions
  async searchPlaces(query) {
    if (!query || !query.trim()) return [];
    const norm = this.normalizeString(query);

    // 1. Google Places if configured
    if (this.isConfigured) {
      try {
        const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(query)}&key=${this.apiKey}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data.status === 'OK' && Array.isArray(data.predictions)) {
          return data.predictions.map((p) => ({
            placeId: p.place_id,
            description: p.description,
            mainText: p.structured_formatting?.main_text || p.description,
            secondaryText: p.structured_formatting?.secondary_text || '',
          }));
        }
      } catch (err) {
        console.warn('⚠️ Google Places notice:', err.message);
      }
    }

    // 2. OpenStreetMap Search
    try {
      const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5`;
      const resp = await fetch(osmUrl, {
        headers: { 'User-Agent': 'EcoExchange-AI/1.0 (sustainability-platform)' },
      });
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        return data.map((item) => ({
          placeId: item.place_id?.toString() || Math.random().toString(36),
          description: item.display_name,
          mainText: item.name || item.display_name.split(',')[0],
          secondaryText: item.display_name.split(',').slice(1).join(',').trim(),
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          city: item.address?.city || item.address?.town || item.address?.village || '',
          state: item.address?.state || '',
          country: item.address?.country || 'India',
          postalCode: item.address?.postcode || '',
        }));
      }
    } catch (osmErr) {
      // ignore
    }

    // 3. City matrix matches
    const matchedCities = Object.keys(matchingConfig.cityCoordinates).filter((c) => c.includes(norm));
    return matchedCities.map((c) => {
      const coords = matchingConfig.cityCoordinates[c];
      const name = c.charAt(0).toUpperCase() + c.slice(1);
      return {
        placeId: `city_${c}`,
        description: `${name} Industrial Area, India`,
        mainText: `${name} Industrial Zone`,
        secondaryText: 'India',
        lat: coords.lat,
        lng: coords.lng,
        city: name,
        state: 'Telangana',
        country: 'India',
      };
    });
  }

  // Calculate distance between two locations (addresses or coordinates)
  async calculateDistance(origin, destination, originCoords = null, destCoords = null) {
    // If coordinates are explicitly provided for both
    if (originCoords?.lat && originCoords?.lng && destCoords?.lat && destCoords?.lng) {
      const dist = this.calculateHaversineDistance(originCoords.lat, originCoords.lng, destCoords.lat, destCoords.lng);
      return {
        distanceKm: dist,
        distanceText: `${dist} km`,
        durationText: `${Math.round(dist / 45 * 60)} mins est.`,
        provider: 'Haversine Coordinates',
      };
    }

    const normOrigin = this.normalizeString(origin);
    const normDest = this.normalizeString(destination);

    if (!normOrigin || !normDest) {
      return {
        distanceKm: null,
        distanceText: 'Distance unavailable',
        durationText: null,
        provider: 'Missing Location Data',
      };
    }

    // Same location / same city hub
    if (normOrigin === normDest) {
      return {
        distanceKm: 5,
        distanceText: '5 km (Same City Hub)',
        durationText: '15 mins est.',
        provider: 'Local Co-location',
      };
    }

    // 1. Google Maps Distance Matrix API if configured
    if (this.isConfigured) {
      try {
        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${this.apiKey}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data.status === 'OK' && data.rows?.[0]?.elements?.[0]?.status === 'OK') {
          const element = data.rows[0].elements[0];
          const distKm = Math.round(element.distance.value / 1000);
          return {
            distanceKm: distKm,
            distanceText: element.distance.text || `${distKm} km`,
            durationText: element.duration.text || `${Math.round(distKm / 45 * 60)} mins`,
            provider: 'Google Maps Distance Matrix API',
          };
        }
      } catch (err) {
        console.warn('⚠️ Google Maps Distance Matrix notice:', err.message);
      }
    }

    // 2. Offline lookup using city coordinates & Haversine
    const city1 = Object.keys(matchingConfig.cityCoordinates).find((c) => normOrigin.includes(c));
    const city2 = Object.keys(matchingConfig.cityCoordinates).find((c) => normDest.includes(c));

    if (city1 && city2) {
      const coords1 = matchingConfig.cityCoordinates[city1];
      const coords2 = matchingConfig.cityCoordinates[city2];
      const dist = this.calculateHaversineDistance(coords1.lat, coords1.lng, coords2.lat, coords2.lng);
      return {
        distanceKm: dist,
        distanceText: `${dist} km`,
        durationText: `${Math.round(dist / 50 * 60)} mins est.`,
        provider: 'Offline Spatial Intelligence',
      };
    }

    // If neither exists or coordinates cannot be resolved, return null without fabricating
    return {
      distanceKm: null,
      distanceText: 'Distance unavailable',
      durationText: null,
      provider: 'Unassigned Location',
    };
  }

  getStatus() {
    return {
      configured: this.isConfigured,
      provider: this.isConfigured ? 'Google Maps API' : 'Spatial Coordinate Engine',
      apiKeySet: Boolean(this.apiKey && this.apiKey.trim() !== ''),
    };
  }
}

module.exports = new MapsService();

