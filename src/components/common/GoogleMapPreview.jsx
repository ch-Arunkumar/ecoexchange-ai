import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Compass, ExternalLink, Truck, AlertCircle } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mapsService } from '@/services/mapsService';

// Custom Manufacturer Warehouse Pin
const warehousePinIcon = L.divIcon({
  className: 'custom-mfg-pin',
  html: `
    <div style="
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #10b981, #047857);
      border: 3px solid #ffffff;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.6);
    ">
      <div style="transform: rotate(45deg); color: white; font-size: 13px; font-weight: bold;">🏢</div>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

// Custom Buyer Facility Pin
const buyerPinIcon = L.divIcon({
  className: 'custom-buyer-pin',
  html: `
    <div style="
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      border: 3px solid #ffffff;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.6);
    ">
      <div style="transform: rotate(45deg); color: white; font-size: 13px; font-weight: bold;">🏭</div>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

export const GoogleMapPreview = ({
  origin = null,
  destination = null,
  originCoords = null,
  destinationCoords = null,
  buyerFacilityName = null,
  manufacturerFacilityName = null,
  distanceText = null,
  durationText = null,
  className = '',
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const [resolvedOriginCoords, setResolvedOriginCoords] = useState(
    originCoords?.lat && originCoords?.lng
      ? { lat: Number(originCoords.lat), lng: Number(originCoords.lng) }
      : null
  );

  const [resolvedDestCoords, setResolvedDestCoords] = useState(
    destinationCoords?.lat && destinationCoords?.lng
      ? { lat: Number(destinationCoords.lat), lng: Number(destinationCoords.lng) }
      : null
  );

  const isInvalidDestination =
    !destination ||
    destination === 'Buyer location not provided' ||
    destination === 'Location not specified' ||
    destination === 'Unable to determine buyer location';

  // Dynamic Geocoding for Origin if coordinates are missing
  useEffect(() => {
    if (originCoords?.lat && originCoords?.lng) {
      setResolvedOriginCoords({ lat: Number(originCoords.lat), lng: Number(originCoords.lng) });
      return;
    }

    if (origin && origin.trim()) {
      let isMounted = true;
      mapsService
        .geocode(origin)
        .then((res) => {
          if (isMounted && res?.data?.lat && res?.data?.lng) {
            setResolvedOriginCoords({ lat: Number(res.data.lat), lng: Number(res.data.lng) });
          }
        })
        .catch(() => {
          if (isMounted) setResolvedOriginCoords(null);
        });
      return () => {
        isMounted = false;
      };
    } else {
      setResolvedOriginCoords(null);
    }
  }, [origin, originCoords?.lat, originCoords?.lng]);

  // Dynamic Geocoding for Destination if coordinates are missing
  useEffect(() => {
    if (destinationCoords?.lat && destinationCoords?.lng) {
      setResolvedDestCoords({ lat: Number(destinationCoords.lat), lng: Number(destinationCoords.lng) });
      return;
    }

    if (!isInvalidDestination && destination && destination.trim()) {
      let isMounted = true;
      mapsService
        .geocode(destination)
        .then((res) => {
          if (isMounted && res?.data?.lat && res?.data?.lng) {
            setResolvedDestCoords({ lat: Number(res.data.lat), lng: Number(res.data.lng) });
          }
        })
        .catch(() => {
          if (isMounted) setResolvedDestCoords(null);
        });
      return () => {
        isMounted = false;
      };
    } else {
      setResolvedDestCoords(null);
    }
  }, [destination, destinationCoords?.lat, destinationCoords?.lng, isInvalidDestination]);

  // Calculate distance in km
  const calcDist = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  const hasOrigin = Boolean(resolvedOriginCoords?.lat && resolvedOriginCoords?.lng);
  const hasDest = Boolean(resolvedDestCoords?.lat && resolvedDestCoords?.lng && !isInvalidDestination);

  const calculatedDistance =
    distanceText ||
    (hasOrigin && hasDest
      ? `${calcDist(
          resolvedOriginCoords.lat,
          resolvedOriginCoords.lng,
          resolvedDestCoords.lat,
          resolvedDestCoords.lng
        )} km`
      : null);

  const estimatedTime =
    durationText ||
    (calculatedDistance
      ? `~${Math.round(parseFloat(calculatedDistance) * 1.6 + 8)} mins`
      : null);

  // Map Initialization & Rendering
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (!hasOrigin && !hasDest) {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      return;
    }

    const defaultCenter = hasOrigin
      ? [resolvedOriginCoords.lat, resolvedOriginCoords.lng]
      : [resolvedDestCoords.lat, resolvedDestCoords.lng];

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: defaultCenter,
        zoom: 12,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing layers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer);
      }
    });

    const activeMarkers = [];

    // Add Manufacturer Warehouse Marker (if available)
    if (hasOrigin) {
      const mfgMarker = L.marker([resolvedOriginCoords.lat, resolvedOriginCoords.lng], {
        icon: warehousePinIcon,
      }).addTo(map);
      mfgMarker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px;">
          <strong style="color: #059669;">🏢 Manufacturer Warehouse (Origin)</strong>
          <p style="margin: 3px 0 0; color: #475569;">${origin || 'Manufacturer Facility'}</p>
        </div>
      `);
      activeMarkers.push([resolvedOriginCoords.lat, resolvedOriginCoords.lng]);
    }

    // Add Buyer Facility Marker (if available)
    if (hasDest) {
      const buyerMarker = L.marker([resolvedDestCoords.lat, resolvedDestCoords.lng], {
        icon: buyerPinIcon,
      }).addTo(map);
      buyerMarker.bindPopup(`
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px;">
          <strong style="color: #2563eb;">🏭 Buyer Facility (Destination)</strong>
          <p style="margin: 3px 0 0; color: #475569;">${buyerFacilityName ? `${buyerFacilityName} — ` : ''}${destination}</p>
        </div>
      `);
      activeMarkers.push([resolvedDestCoords.lat, resolvedDestCoords.lng]);
    }

    // Fetch and Draw Turn-by-Turn Road Route Geometry only when BOTH points exist
    if (hasOrigin && hasDest) {
      const fetchAndDrawRoadRoute = async () => {
        let roadLatLngs = [
          [resolvedOriginCoords.lat, resolvedOriginCoords.lng],
          [resolvedDestCoords.lat, resolvedDestCoords.lng],
        ];

        try {
          const res = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${resolvedOriginCoords.lng},${resolvedOriginCoords.lat};${resolvedDestCoords.lng},${resolvedDestCoords.lat}?overview=full&geometries=geojson`
          );
          if (res.ok) {
            const json = await res.json();
            if (json.routes && json.routes.length > 0) {
              const coords = json.routes[0].geometry.coordinates; // [lng, lat]
              roadLatLngs = coords.map(([lng, lat]) => [lat, lng]);
            }
          }
        } catch (err) {
          console.warn('OSRM route notice:', err.message);
        }

        if (!mapInstanceRef.current) return;

        // Outer Road Casing Halo
        L.polyline(roadLatLngs, {
          color: '#1d4ed8',
          weight: 8,
          opacity: 0.35,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);

        // Primary High-Vis Road Line
        L.polyline(roadLatLngs, {
          color: '#2563eb',
          weight: 5,
          opacity: 0.95,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);

        // Fit map bounds to encompass the complete turn-by-turn road path
        const bounds = L.latLngBounds(roadLatLngs);
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      };

      fetchAndDrawRoadRoute();
    } else if (activeMarkers.length > 0) {
      map.setView(activeMarkers[0], 13);
    }

    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }, [hasOrigin, hasDest, resolvedOriginCoords, resolvedDestCoords, origin, destination, buyerFacilityName]);

  // Direct External Google Maps URL
  const directMapsUrl =
    hasOrigin && hasDest
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
          `${resolvedOriginCoords.lat},${resolvedOriginCoords.lng}`
        )}&destination=${encodeURIComponent(`${resolvedDestCoords.lat},${resolvedDestCoords.lng}`)}`
      : hasOrigin
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${resolvedOriginCoords.lat},${resolvedOriginCoords.lng}`
        )}`
      : null;

  // Complete Empty State (neither origin nor destination)
  if (!hasOrigin && !hasDest && !origin && !destination) {
    return (
      <div className={`overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 p-8 text-center ${className}`}>
        <div className="flex flex-col items-center justify-center gap-2">
          <MapPin className="w-8 h-8 text-slate-300 dark:text-slate-700" />
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Location not provided</p>
          <p className="text-[11px] text-slate-400">No geographic coordinates or verified address available for this listing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md ${className}`}>
      {/* Header Info */}
      <div className="p-4 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
              Spatial Logistics Route
            </span>
            <span className="text-xs font-black text-slate-900 dark:text-white truncate max-w-[280px] sm:max-w-md block">
              {origin || 'Origin Facility'} → {hasDest ? destination : 'Buyer location not provided'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {calculatedDistance && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-black flex items-center gap-1 shadow-2xs">
              <Truck className="w-3.5 h-3.5 text-emerald-500" />
              {calculatedDistance}
            </span>
          )}

          {directMapsUrl && (
            <a
              href={directMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Open in Google Maps"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>

      {/* Interactive Map Canvas */}
      <div className="relative w-full h-56 bg-slate-100 dark:bg-slate-800">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Informative overlay when destination is not provided */}
        {!hasDest && (
          <div className="absolute top-3 right-3 z-1000 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-2 max-w-xs">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Buyer location not provided. Add a verified facility location to display the destination marker.</span>
          </div>
        )}
      </div>

      {/* Route Waypoints Footer */}
      <div className="p-3 bg-slate-50/90 dark:bg-slate-950/70 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 font-medium">
        <div className="flex items-center gap-2 truncate">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">
            <strong>Origin:</strong> {origin || 'Origin Facility'}
          </span>
        </div>

        {estimatedTime && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
            <Navigation className="w-3.5 h-3.5 text-teal-500" />
            <span>{estimatedTime}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleMapPreview;
