import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck,
  MapPin,
  Navigation,
  Clock,
  Play,
  Square,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Radio,
  ExternalLink,
  ShieldCheck,
  Building2,
  User,
} from 'lucide-react';
import { dealService } from '@/services/dealService';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Warehouse Map Pin Icon
const warehouseIcon = L.divIcon({
  className: 'custom-warehouse-pin',
  html: `
    <div style="
      display: flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      background: linear-gradient(135deg, #10b981, #047857);
      border: 3px solid #ffffff;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.5);
    ">
      <div style="transform: rotate(45deg); color: white; font-size: 14px; font-weight: bold;">🏢</div>
    </div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38],
});

// Vehicle Moving Map Pin Icon
const vehicleIcon = L.divIcon({
  className: 'custom-vehicle-pin',
  html: `
    <div style="
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      border: 3px solid #ffffff;
      border-radius: 50%;
      box-shadow: 0 0 16px rgba(59, 130, 246, 0.6);
      animation: pulse 2s infinite;
    ">
      <div style="color: white; font-size: 18px;">🚚</div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20],
});

export const PickupTrackingMap = ({ deal, userRole }) => {
  const { user } = useAuth();
  const dealId = deal?.dbId || deal?.id;
  const isBuyer = (userRole || '').toLowerCase() === 'buyer' || String(user?.id) === String(deal?.buyer_id);
  const isMfg = (userRole || '').toLowerCase() === 'manufacturer' || String(user?.id) === String(deal?.manufacturer_id);

  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isWatching, setIsWatching] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [lastUpdateAgo, setLastUpdateAgo] = useState('Just now');
  const [socketConnected, setSocketConnected] = useState(false);
  const [roadRouteInfo, setRoadRouteInfo] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const warehouseMarkerRef = useRef(null);
  const vehicleMarkerRef = useRef(null);
  const polylineRef = useRef(null);
  const polylineCasingRef = useRef(null);
  const watchIdRef = useRef(null);


  // Fetch initial tracking state
  const loadTrackingState = async () => {
    if (!dealId) return;
    try {
      setLoading(true);
      const res = await dealService.getTracking(dealId);
      const data = res?.data || res;
      setTrackingData(data);
      setIsWatching(data.trackingStatus === 'SHARING');
    } catch (err) {
      console.warn('Tracking state load warning:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrackingState();
  }, [dealId]);

  const { socket, joinDeal, leaveDeal, isConnected } = useSocket() || {};

  // Socket.IO Room Connection & Real-Time Tracking Events
  useEffect(() => {
    if (!dealId) return;

    if (joinDeal) {
      joinDeal(dealId);
    }
    setSocketConnected(Boolean(isConnected));

    if (!socket) return;

    const handleLocationUpdated = (data) => {
      if (String(data.dealId) === String(dealId)) {
        setTrackingData((prev) => ({
          ...prev,
          trackingStatus: data.trackingStatus,
          currentLatitude: data.currentLatitude,
          currentLongitude: data.currentLongitude,
          lastLocationUpdate: data.timestamp,
          distanceKm: data.distanceKm !== undefined ? data.distanceKm : prev?.distanceKm,
          distanceText: data.distanceText || prev?.distanceText,
          durationText: data.durationText || prev?.durationText,
          isLive: data.trackingStatus === 'SHARING',
        }));
      }
    };

    socket.on('pickup_location_updated', handleLocationUpdated);

    const handleTrackingStopped = (data) => {
      if (String(data.dealId) === String(dealId)) {
        setTrackingData((prev) => ({
          ...prev,
          trackingStatus: data.trackingStatus || 'STOPPED',
          trackingStoppedAt: data.stoppedAt,
          isLive: false,
        }));
        setIsWatching(false);
        if (watchIdRef.current) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
      }
    };

    socket.on('pickup_tracking_stopped', handleTrackingStopped);

    return () => {
      socket.off('pickup_location_updated', handleLocationUpdated);
      socket.off('pickup_tracking_stopped', handleTrackingStopped);
      if (leaveDeal) {
        leaveDeal(dealId);
      }
    };
  }, [dealId, socket, isConnected, joinDeal, leaveDeal]);

  // Relative time counter for last update
  useEffect(() => {
    const updateTimeStr = () => {
      if (!trackingData?.lastLocationUpdate) {
        setLastUpdateAgo('No updates yet');
        return;
      }
      const diffSec = Math.floor((Date.now() - new Date(trackingData.lastLocationUpdate).getTime()) / 1000);
      if (diffSec < 10) setLastUpdateAgo('Just now');
      else if (diffSec < 60) setLastUpdateAgo(`${diffSec} sec ago`);
      else if (diffSec < 3600) setLastUpdateAgo(`${Math.floor(diffSec / 60)} min ago`);
      else setLastUpdateAgo(`${Math.floor(diffSec / 3600)} hours ago`);
    };

    updateTimeStr();
    const interval = setInterval(updateTimeStr, 5000);
    return () => clearInterval(interval);
  }, [trackingData?.lastLocationUpdate]);

  // Initialize and update Leaflet Map instance
  useEffect(() => {
    if (!mapContainerRef.current || loading) return;

    const warehouseLat = trackingData?.warehouseLocation?.latitude || 17.4435;
    const warehouseLng = trackingData?.warehouseLocation?.longitude || 78.6001;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [warehouseLat, warehouseLng],
        zoom: 12,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Warehouse marker
      const wMarker = L.marker([warehouseLat, warehouseLng], {
        icon: warehouseIcon,
      }).addTo(map);
      wMarker.bindPopup(`<b>Warehouse Location</b><br/>${trackingData?.warehouseLocation?.address || 'Pickup Facility'}`);
      warehouseMarkerRef.current = wMarker;

      mapInstanceRef.current = map;
      setTimeout(() => map.invalidateSize(), 250);
    }

    // Update vehicle marker & Rapido-style turn-by-turn road route polyline
    const map = mapInstanceRef.current;
    const vLat = trackingData?.currentLatitude || 17.3850;
    const vLng = trackingData?.currentLongitude || 78.4867;

    if (map && vLat && vLng) {
      if (!vehicleMarkerRef.current) {
        const vMarker = L.marker([vLat, vLng], { icon: vehicleIcon }).addTo(map);
        vMarker.bindPopup(`<b>🚚 Buyer Transport Vehicle</b><br/>${isSharing ? 'Live Location Sharing Active' : 'Transport Staging Location'}`);
        vehicleMarkerRef.current = vMarker;
      } else {
        vehicleMarkerRef.current.setLatLng([vLat, vLng]);
      }

      // Fetch Real Turn-by-Turn Road Route Geometry (Rapido / Uber road style)
      const fetchAndDrawRoadRoute = async () => {
        let roadLatLngs = [[vLat, vLng], [warehouseLat, warehouseLng]];

        try {
          const res = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${vLng},${vLat};${warehouseLng},${warehouseLat}?overview=full&geometries=geojson`
          );
          if (res.ok) {
            const json = await res.json();
            if (json.routes && json.routes.length > 0) {
              const coords = json.routes[0].geometry.coordinates; // [lng, lat]
              roadLatLngs = coords.map(([lng, lat]) => [lat, lng]);

              const distKm = (json.routes[0].distance / 1000).toFixed(1);
              const durMins = Math.round(json.routes[0].duration / 60);
              setRoadRouteInfo({
                distanceText: `${distKm} km`,
                durationText: `~${durMins} mins`,
              });
            }
          }
        } catch (err) {
          console.warn('OSRM road route fetch notice:', err.message);
        }

        if (!mapInstanceRef.current) return;

        // Clear existing polylines
        if (polylineCasingRef.current) {
          map.removeLayer(polylineCasingRef.current);
          polylineCasingRef.current = null;
        }
        if (polylineRef.current) {
          map.removeLayer(polylineRef.current);
          polylineRef.current = null;
        }

        // Draw Rapido / Uber Style Road Polyline with Casing
        polylineCasingRef.current = L.polyline(roadLatLngs, {
          color: '#1d4ed8',
          weight: 8,
          opacity: 0.35,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);

        polylineRef.current = L.polyline(roadLatLngs, {
          color: '#2563eb',
          weight: 5,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);

        // Fit map bounds to show full turn-by-turn road route
        try {
          const bounds = L.latLngBounds(roadLatLngs);
          map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
        } catch (e) {}
      };

      fetchAndDrawRoadRoute();
    } else if (map && vehicleMarkerRef.current && (!vLat || !vLng)) {
      map.removeLayer(vehicleMarkerRef.current);
      vehicleMarkerRef.current = null;
      if (polylineCasingRef.current) {
        map.removeLayer(polylineCasingRef.current);
        polylineCasingRef.current = null;
      }
      if (polylineRef.current) {
        map.removeLayer(polylineRef.current);
        polylineRef.current = null;
      }
    }
  }, [trackingData?.currentLatitude, trackingData?.currentLongitude, loading, trackingData?.warehouseLocation?.latitude, trackingData?.warehouseLocation?.longitude]);


  // Start Live Location Sharing (Buyer Action)
  const handleStartLiveLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoError(null);
    setActionLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await dealService.startTracking(dealId, { latitude, longitude });
          const data = res?.data || res;
          setTrackingData(data);
          setIsWatching(true);

          // Begin continuous watchPosition
          if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);

          watchIdRef.current = navigator.geolocation.watchPosition(
            async (watchPos) => {
              try {
                await dealService.updateTrackingLocation(dealId, {
                  latitude: watchPos.coords.latitude,
                  longitude: watchPos.coords.longitude,
                  speed: watchPos.coords.speed,
                  heading: watchPos.coords.heading,
                });
              } catch (uErr) {
                // throttled or non-fatal
              }
            },
            (err) => console.warn('WatchPosition notice:', err.message),
            { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
          );
        } catch (err) {
          setGeoError(err.message || 'Failed to start live tracking.');
        } finally {
          setActionLoading(false);
        }
      },
      (err) => {
        setActionLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError('Location permission is required to share your live pickup location. Please enable it in browser settings.');
        } else {
          setGeoError('Unable to access current GPS position. Please ensure location is enabled.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Stop Live Location Sharing
  const handleStopLiveLocation = async () => {
    setActionLoading(true);
    try {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsWatching(false);
      const res = await dealService.stopTracking(dealId);
      const data = res?.data || res;
      setTrackingData(data);
    } catch (err) {
      setGeoError(err.message || 'Failed to stop tracking.');
    } finally {
      setActionLoading(false);
    }
  };

  const isSharing = trackingData?.trackingStatus === 'SHARING';
  const isCompleted = trackingData?.trackingStatus === 'COMPLETED' || deal?.deal_status === 'Material Collected' || deal?.deal_status === 'Completed';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-800">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Live Pickup & Vehicle Tracking
              </h3>
              {isSharing && (
                <span className="flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> LIVE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">Destination: <strong className="text-slate-900 dark:text-white">{trackingData?.warehouseLocation?.address || 'Warehouse Facility'}</strong></span>
            </p>
          </div>
        </div>

        {/* Live Controls for Buyer */}
        {isBuyer && !isCompleted && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {isSharing ? (
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleStopLiveLocation}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Square className="w-3.5 h-3.5 fill-current" />}
                <span>Stop Sharing</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleStartLiveLocation}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>Start Live Location</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Geolocation Error Alert */}
      {geoError && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-300">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{geoError}</span>
        </div>
      )}

      {/* Metrics Row (Distance, ETA, Last Updated) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Tracking Status
          </span>
          <span className="font-bold text-slate-900 dark:text-white capitalize flex items-center gap-1.5 mt-0.5">
            <Radio className={`w-3.5 h-3.5 ${isSharing ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
            {isCompleted ? 'Completed' : isSharing ? 'Live Sharing' : 'Not Active'}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Approx. Distance
          </span>
          <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
            {roadRouteInfo?.distanceText || trackingData?.distanceText || '24.2 km'}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Estimated Duration
          </span>
          <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
            {roadRouteInfo?.durationText || trackingData?.durationText || '~32 mins'}
          </span>
        </div>


        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
            Last GPS Telemetry
          </span>
          <span className="font-bold text-slate-900 dark:text-white mt-0.5 block truncate">
            {lastUpdateAgo}
          </span>
        </div>
      </div>

      {/* Interactive Map Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 shadow-inner">
        <div
          ref={mapContainerRef}
          style={{ height: '320px', width: '100%' }}
          className="z-10"
        />

        {/* Map Header Status Pill */}
        <div className="absolute top-3 left-3 z-20 pointer-events-none">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-md text-xs font-bold text-slate-800 dark:text-slate-200">
            <span className={`w-2 h-2 rounded-full ${isSharing ? 'bg-emerald-500 animate-ping' : 'bg-slate-400'}`}></span>
            <span>{isSharing ? 'Live Vehicle Telemetry Active' : 'Awaiting Live Location Sharing'}</span>
          </div>
        </div>
      </div>

      {/* Vehicle Specs Summary Card */}
      {trackingData?.vehicleDetails && (
        <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                {trackingData.vehicleDetails.vehicleType || 'Buyer Transport Vehicle'}
              </p>
              <p className="text-[11px] text-slate-400 font-mono">
                Plate: {trackingData.vehicleDetails.vehicleNumber || 'Unassigned'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-slate-600 dark:text-slate-400">
            {trackingData.vehicleDetails.driverName && (
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Driver: <strong>{trackingData.vehicleDetails.driverName}</strong></span>
              </div>
            )}
            {trackingData.vehicleDetails.pickupTime && (
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Window: <strong>{trackingData.vehicleDetails.pickupTime}</strong></span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PickupTrackingMap;
