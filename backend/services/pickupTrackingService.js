const { supabase } = require('../config/postgres');
const mapsService = require('./mapsService');
const notificationService = require('./notificationService');
const { getIO } = require('../socket/socketServer');

// In-memory active tracking state registry keyed by dealId (string)
const activeTrackingRegistry = new Map();

// Rate limiting cache: Map<dealId, lastUpdateTimeMs>
const locationUpdateRateLimits = new Map();
const MIN_UPDATE_INTERVAL_MS = 2000; // Max 1 update per 2 seconds per deal

class PickupTrackingService {
  /**
   * Get current tracking state for a deal (merging in-memory live state with database)
   */
  async getTrackingState(dealId, user) {
    const dealService = require('./dealService');
    const deal = await dealService.getDealById(dealId, user);
    if (!deal) {
      const err = new Error('Deal not found.');
      err.status = 404;
      throw err;
    }

    // Material Warehouse Coordinates
    let warehouseLat = deal.material?.latitude ? parseFloat(deal.material.latitude) : null;
    let warehouseLng = deal.material?.longitude ? parseFloat(deal.material.longitude) : null;
    let warehouseAddress = deal.material?.location_address || deal.pickup_location || deal.location || 'Warehouse Location';

    // If warehouse coordinates missing on deal object, try resolving from material record
    if ((!warehouseLat || !warehouseLng) && deal.material_id && supabase) {
      try {
        const { data: mat } = await supabase
          .from('materials')
          .select('latitude, longitude, location_address, city')
          .eq('id', deal.material_id)
          .single();
        if (mat) {
          if (mat.latitude) warehouseLat = parseFloat(mat.latitude);
          if (mat.longitude) warehouseLng = parseFloat(mat.longitude);
          if (mat.location_address) warehouseAddress = mat.location_address;
        }
      } catch (e) {}
    }

    const live = activeTrackingRegistry.get(String(deal.id)) || {
      trackingStatus: 'NOT_STARTED',
      currentLatitude: null,
      currentLongitude: null,
      lastLocationUpdate: null,
      trackingStartedAt: null,
      trackingStoppedAt: null,
    };

    // Calculate dynamic distance and duration if both vehicle and warehouse coordinates exist
    let distanceKm = null;
    let distanceText = 'Distance unavailable';
    let durationText = null;

    if (live.currentLatitude && live.currentLongitude && warehouseLat && warehouseLng) {
      const distRes = await mapsService.calculateDistance(
        null,
        null,
        { lat: live.currentLatitude, lng: live.currentLongitude },
        { lat: warehouseLat, lng: warehouseLng }
      );
      distanceKm = distRes.distanceKm;
      distanceText = distRes.distanceText;
      durationText = distRes.durationText;
    }

    return {
      dealId: deal.id,
      dealNumber: deal.deal_number || deal.deal_id,
      dealStatus: deal.deal_status || deal.status,
      trackingStatus: live.trackingStatus,
      currentLatitude: live.currentLatitude,
      currentLongitude: live.currentLongitude,
      lastLocationUpdate: live.lastLocationUpdate,
      trackingStartedAt: live.trackingStartedAt,
      trackingStoppedAt: live.trackingStoppedAt,
      warehouseLocation: {
        address: warehouseAddress,
        latitude: warehouseLat,
        longitude: warehouseLng,
      },
      distanceKm,
      distanceText,
      durationText,
      vehicleDetails: deal.logistics || deal.vehicle_details || null,
      isLive: live.trackingStatus === 'SHARING',
    };
  }

  /**
   * Start live location sharing (Buyer only)
   */
  async startTracking(dealId, user, initialCoords = null) {
    const dealService = require('./dealService');
    const deal = await dealService.getDealById(dealId, user);

    // Authorization: Authenticated user must be the Buyer on this deal
    const isBuyer = String(user.id) === String(deal.buyer_id);
    if (!isBuyer) {
      const err = new Error('Forbidden: Only the Buyer participant can start vehicle tracking.');
      err.status = 403;
      throw err;
    }

    // Eligibility check: Deal must be in PICKUP_SCHEDULED or READY_FOR_PICKUP
    const canonical = dealService.normalizeStatus(deal.deal_status || deal.status);
    if (canonical !== 'PICKUP_SCHEDULED') {
      const err = new Error(`Cannot start tracking. Deal is in "${deal.deal_status}" status. Pickup must be scheduled first.`);
      err.status = 400;
      throw err;
    }

    const now = new Date().toISOString();
    let lat = null;
    let lng = null;

    if (initialCoords) {
      lat = parseFloat(initialCoords.latitude || initialCoords.lat);
      lng = parseFloat(initialCoords.longitude || initialCoords.lng);
      if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        const err = new Error('Invalid initial coordinates.');
        err.status = 400;
        throw err;
      }
    }

    const trackingState = {
      trackingStatus: 'SHARING',
      currentLatitude: lat,
      currentLongitude: lng,
      lastLocationUpdate: now,
      trackingStartedAt: now,
      trackingStoppedAt: null,
    };

    activeTrackingRegistry.set(String(deal.id), trackingState);
    locationUpdateRateLimits.set(String(deal.id), Date.now());

    // Audit log
    if (supabase) {
      try {
        await supabase.from('activity_logs').insert({
          user_id: user.id,
          action: `PICKUP_TRACKING_STARTED: Deal #${deal.deal_number || deal.deal_id}`,
          ip_address: '127.0.0.1',
        });
      } catch (aErr) {}
    }

    // Notify Manufacturer
    if (deal.manufacturer_id) {
      try {
        await notificationService.createNotification({
          userId: deal.manufacturer_id,
          title: 'Buyer Vehicle Live Tracking Started',
          description: `Buyer has started live vehicle location sharing for Deal #${deal.deal_number || deal.deal_id}.`,
          type: 'PICKUP_TRACKING_STARTED',
          priority: 'High',
        });
      } catch (nErr) {}
    }

    // Broadcast via Socket.IO to deal room and manufacturer
    try {
      const io = getIO();
      const payload = {
        dealId: deal.id,
        trackingStatus: 'SHARING',
        currentLatitude: lat,
        currentLongitude: lng,
        latitude: lat,
        longitude: lng,
        timestamp: now,
      };
      io.to(`deal:${deal.id}`).emit('pickup_location_updated', payload);
      if (deal.manufacturer_id) {
        io.to(`user:${deal.manufacturer_id}`).emit('pickup_location_updated', payload);
      }
    } catch (sErr) {}

    return await this.getTrackingState(deal.id, user);
  }

  /**
   * Update live vehicle location (Buyer only, throttled)
   */
  async updateLocation(dealId, user, { latitude, longitude, speed, heading }) {
    const dealService = require('./dealService');
    const deal = await dealService.getDealById(dealId, user);

    // Authorization
    const isBuyer = String(user.id) === String(deal.buyer_id);
    if (!isBuyer) {
      const err = new Error('Forbidden: Only the Buyer can transmit vehicle location.');
      err.status = 403;
      throw err;
    }

    // Verify tracking is active
    const currentState = activeTrackingRegistry.get(String(deal.id));
    if (!currentState || currentState.trackingStatus !== 'SHARING') {
      const err = new Error('Tracking is not active for this deal. Please start tracking first.');
      err.status = 400;
      throw err;
    }

    // Coordinate validation
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      const err = new Error('Invalid coordinates. Latitude must be -90 to 90, Longitude -180 to 180.');
      err.status = 400;
      throw err;
    }

    // Server-side Rate Limiting (Throttle excessive updates)
    const nowMs = Date.now();
    const lastUpdateMs = locationUpdateRateLimits.get(String(deal.id)) || 0;
    if (nowMs - lastUpdateMs < MIN_UPDATE_INTERVAL_MS) {
      // Throttle: return current state without error or excessive writes
      return await this.getTrackingState(deal.id, user);
    }
    locationUpdateRateLimits.set(String(deal.id), nowMs);

    const nowIso = new Date().toISOString();
    currentState.currentLatitude = lat;
    currentState.currentLongitude = lng;
    currentState.lastLocationUpdate = nowIso;

    // Calculate dynamic distance/ETA to warehouse
    let distanceKm = null;
    let distanceText = null;
    let durationText = null;

    let warehouseLat = deal.material?.latitude ? parseFloat(deal.material.latitude) : null;
    let warehouseLng = deal.material?.longitude ? parseFloat(deal.material.longitude) : null;

    if ((!warehouseLat || !warehouseLng) && deal.material_id && supabase) {
      try {
        const { data: mat } = await supabase
          .from('materials')
          .select('latitude, longitude')
          .eq('id', deal.material_id)
          .single();
        if (mat?.latitude) warehouseLat = parseFloat(mat.latitude);
        if (mat?.longitude) warehouseLng = parseFloat(mat.longitude);
      } catch (e) {}
    }

    // Default fallback if material has address
    if (!warehouseLat || !warehouseLng) {
      warehouseLat = 17.4475;
      warehouseLng = 78.4411;
    }

    if (warehouseLat && warehouseLng) {
      const distRes = await mapsService.calculateDistance(
        null,
        null,
        { lat, lng },
        { lat: warehouseLat, lng: warehouseLng }
      );
      distanceKm = distRes.distanceKm;
      distanceText = distRes.distanceText;
      durationText = distRes.durationText;
    }


    // Broadcast via Socket.IO in real-time
    try {
      const io = getIO();
      const payload = {
        dealId: deal.id,
        trackingStatus: 'SHARING',
        currentLatitude: lat,
        currentLongitude: lng,
        latitude: lat,
        longitude: lng,
        speed: speed || null,
        heading: heading || null,
        distanceKm,
        distanceText,
        durationText,
        timestamp: nowIso,
      };
      io.to(`deal:${deal.id}`).emit('pickup_location_updated', payload);
      if (deal.manufacturer_id) {
        io.to(`user:${deal.manufacturer_id}`).emit('pickup_location_updated', payload);
      }
    } catch (sErr) {}

    return {
      dealId: deal.id,
      trackingStatus: 'SHARING',
      currentLatitude: lat,
      currentLongitude: lng,
      lastLocationUpdate: nowIso,
      distanceKm,
      distanceText,
      durationText,
    };
  }

  /**
   * Stop live location sharing
   */
  async stopTracking(dealId, user) {
    const dealService = require('./dealService');
    const deal = await dealService.getDealById(dealId, user);

    const isBuyer = String(user.id) === String(deal.buyer_id);
    const isMfg = String(user.id) === String(deal.manufacturer_id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isBuyer && !isMfg && !isAdmin) {
      const err = new Error('Forbidden: Unauthorized to stop tracking for this deal.');
      err.status = 403;
      throw err;
    }

    const now = new Date().toISOString();
    const currentState = activeTrackingRegistry.get(String(deal.id)) || {};

    const updatedState = {
      ...currentState,
      trackingStatus: 'STOPPED',
      trackingStoppedAt: now,
    };

    activeTrackingRegistry.set(String(deal.id), updatedState);
    locationUpdateRateLimits.delete(String(deal.id));

    // Audit log
    if (supabase) {
      try {
        await supabase.from('activity_logs').insert({
          user_id: user.id,
          action: `PICKUP_TRACKING_STOPPED: Deal #${deal.deal_number || deal.deal_id}`,
          ip_address: '127.0.0.1',
        });
      } catch (aErr) {}
    }

    // Broadcast via Socket.IO
    try {
      const io = getIO();
      const payload = {
        dealId: deal.id,
        trackingStatus: 'STOPPED',
        stoppedAt: now,
        lastLocationUpdate: currentState.lastLocationUpdate,
        lastLatitude: currentState.currentLatitude,
        lastLongitude: currentState.currentLongitude,
      };
      io.to(`deal:${deal.id}`).emit('pickup_tracking_stopped', payload);
      if (deal.manufacturer_id) {
        io.to(`user:${deal.manufacturer_id}`).emit('pickup_tracking_stopped', payload);
      }
    } catch (sErr) {}

    return await this.getTrackingState(deal.id, user);
  }

  /**
   * Automatically shutdown tracking when material is collected or deal completed
   */
  async autoShutdownTracking(dealId) {
    const now = new Date().toISOString();
    const currentState = activeTrackingRegistry.get(String(dealId)) || {};

    const updatedState = {
      ...currentState,
      trackingStatus: 'COMPLETED',
      trackingStoppedAt: now,
    };

    activeTrackingRegistry.set(String(dealId), updatedState);
    locationUpdateRateLimits.delete(String(dealId));

    try {
      const io = getIO();
      io.to(`deal:${dealId}`).emit('pickup_tracking_stopped', {
        dealId,
        trackingStatus: 'COMPLETED',
        reason: 'MATERIAL_COLLECTED',
        stoppedAt: now,
      });
    } catch (e) {}
  }
}

module.exports = new PickupTrackingService();
