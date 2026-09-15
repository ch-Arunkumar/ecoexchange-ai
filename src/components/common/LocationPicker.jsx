import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Navigation, CheckCircle2, AlertTriangle, Loader2, Save } from 'lucide-react';
import { mapsService } from '@/services/mapsService';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet's default marker icons in bundlers
const customMarkerIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `
    <div style="
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #10b981, #059669);
      border: 3px solid #ffffff;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.45);
      cursor: grab;
    ">
      <div style="
        width: 12px;
        height: 12px;
        background: #ffffff;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

export const LocationPicker = ({
  locationData,
  onChange,
  onConfirm,
  onSave,
  isSaving = false,
  saveSuccessMessage = null,
  disabled = false,
  label = 'Facility Location',
  placeholder = 'Search facility location (street, industrial area, city, PIN code)...',
  saveButtonText = 'Save Location',
}) => {
  const [searchQuery, setSearchQuery] = useState(locationData?.address || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isGeolocating, setIsGeolocating] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [confirmed, setConfirmed] = useState(Boolean(locationData?.confirmed));
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Map state
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  const hasCoords = Boolean(locationData?.lat && locationData?.lng && !isNaN(Number(locationData.lat)) && !isNaN(Number(locationData.lng)));
  const currentLat = hasCoords ? Number(locationData.lat) : null;
  const currentLng = hasCoords ? Number(locationData.lng) : null;

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const centerCoords = hasCoords ? [currentLat, currentLng] : [20.5937, 78.9629]; // Default to regional overview with NO marker
      const initialZoom = hasCoords ? 14 : 5;

      const map = L.map(mapContainerRef.current, {
        center: centerCoords,
        zoom: initialZoom,
        zoomControl: true,
        attributionControl: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      if (hasCoords) {
        const marker = L.marker([currentLat, currentLng], {
          icon: customMarkerIcon,
          draggable: true,
        }).addTo(map);

        marker.on('dragend', async (e) => {
          const position = e.target.getLatLng();
          handlePositionChange(position.lat, position.lng, 'MAP_DRAG');
        });

        markerRef.current = marker;
      }

      // Map click event to set or reposition marker
      map.on('click', async (e) => {
        const { lat, lng } = e.latlng;
        if (!markerRef.current) {
          const marker = L.marker([lat, lng], {
            icon: customMarkerIcon,
            draggable: true,
          }).addTo(map);

          marker.on('dragend', async (ev) => {
            const position = ev.target.getLatLng();
            handlePositionChange(position.lat, position.lng, 'MAP_DRAG');
          });

          markerRef.current = marker;
        } else {
          markerRef.current.setLatLng([lat, lng]);
        }
        handlePositionChange(lat, lng, 'MAP_CLICK');
      });

      mapInstanceRef.current = map;

      // Invalidate size after initial layout render
      setTimeout(() => {
        map.invalidateSize();
      }, 250);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  // Update map center and marker when coordinates change externally
  useEffect(() => {
    if (mapInstanceRef.current && hasCoords) {
      if (!markerRef.current) {
        const marker = L.marker([currentLat, currentLng], {
          icon: customMarkerIcon,
          draggable: true,
        }).addTo(mapInstanceRef.current);

        marker.on('dragend', async (e) => {
          const position = e.target.getLatLng();
          handlePositionChange(position.lat, position.lng, 'MAP_DRAG');
        });

        markerRef.current = marker;
      } else {
        markerRef.current.setLatLng([currentLat, currentLng]);
      }
      mapInstanceRef.current.setView([currentLat, currentLng], 14, { animate: true });
    }
  }, [currentLat, currentLng, hasCoords]);

  // Position change & Reverse Geocoding handler
  const handlePositionChange = async (lat, lng, source = 'MAP_CLICK') => {
    setIsReverseGeocoding(true);
    setGeoError(null);
    setConfirmed(false);

    try {
      const res = await mapsService.reverseGeocode(lat, lng);
      const data = res?.data || res;
      const resolvedAddress = data.formattedAddress || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      const resolvedCity = data.city || '';

      setSearchQuery(resolvedAddress);

      const updated = {
        address: resolvedAddress,
        city: resolvedCity,
        state: data.state || '',
        country: data.country || 'India',
        postalCode: data.postalCode || '',
        lat,
        lng,
        latitude: lat,
        longitude: lng,
        source,
        confirmed: false,
      };

      if (onChange) onChange(updated);
    } catch (err) {
      console.warn('Reverse geocoding notice:', err);
      const fallbackAddress = `Facility Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
      setSearchQuery(fallbackAddress);

      if (onChange) {
        onChange({
          address: fallbackAddress,
          city: '',
          lat,
          lng,
          latitude: lat,
          longitude: lng,
          source,
          confirmed: false,
        });
      }
    } finally {
      setIsReverseGeocoding(false);
    }
  };

  // Search Places Autocomplete Input with Debounce
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    setConfirmed(false);
    setGeoError(null);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!val || val.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await mapsService.searchPlaces(val);
        const list = res?.data || res || [];
        setSuggestions(list);
        setShowSuggestions(list.length > 0);
      } catch (err) {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);
  };

  // Select Place Suggestion
  const handleSelectSuggestion = async (suggestion) => {
    setShowSuggestions(false);
    setSearchQuery(suggestion.description || suggestion.mainText);
    setGeoError(null);
    setConfirmed(false);

    let lat = suggestion.lat;
    let lng = suggestion.lng;

    // If coordinates missing on suggestion, geocode it
    if (!lat || !lng) {
      try {
        setIsReverseGeocoding(true);
        const geoRes = await mapsService.geocode(suggestion.description);
        const geoData = geoRes?.data || geoRes;
        if (geoData?.lat && geoData?.lng) {
          lat = Number(geoData.lat);
          lng = Number(geoData.lng);
        }
      } catch (e) {
        console.warn('Geocoding suggestion error:', e);
      } finally {
        setIsReverseGeocoding(false);
      }
    }

    if (lat && lng) {
      if (mapInstanceRef.current) {
        if (!markerRef.current) {
          const marker = L.marker([lat, lng], {
            icon: customMarkerIcon,
            draggable: true,
          }).addTo(mapInstanceRef.current);

          marker.on('dragend', async (e) => {
            const position = e.target.getLatLng();
            handlePositionChange(position.lat, position.lng, 'MAP_DRAG');
          });

          markerRef.current = marker;
        } else {
          markerRef.current.setLatLng([lat, lng]);
        }
        mapInstanceRef.current.setView([lat, lng], 15, { animate: true });
      }

      if (onChange) {
        onChange({
          address: suggestion.description,
          city: suggestion.city || '',
          state: suggestion.state || '',
          country: suggestion.country || 'India',
          postalCode: suggestion.postalCode || '',
          lat,
          lng,
          latitude: lat,
          longitude: lng,
          source: 'SEARCH',
          confirmed: false,
        });
      }
    }
  };

  // "Use My Current Location" - Explicit Browser Geolocation API
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser. You can search for your facility or select it on the map.');
      return;
    }

    setIsGeolocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        if (mapInstanceRef.current) {
          if (!markerRef.current) {
            const marker = L.marker([lat, lng], {
              icon: customMarkerIcon,
              draggable: true,
            }).addTo(mapInstanceRef.current);

            marker.on('dragend', async (e) => {
              const pos = e.target.getLatLng();
              handlePositionChange(pos.lat, pos.lng, 'MAP_DRAG');
            });

            markerRef.current = marker;
          } else {
            markerRef.current.setLatLng([lat, lng]);
          }
          mapInstanceRef.current.setView([lat, lng], 15, { animate: true });
        }

        await handlePositionChange(lat, lng, 'CURRENT_LOCATION');
        setIsGeolocating(false);
      },
      (error) => {
        setIsGeolocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGeoError('Location permission was denied. You can search for your facility or select it manually on the map.');
            break;
          case error.POSITION_UNAVAILABLE:
            setGeoError('Unable to determine your current location. Please search for your facility address.');
            break;
          case error.TIMEOUT:
            setGeoError('Location request timed out. Please try again or search manually.');
            break;
          default:
            setGeoError('An error occurred while fetching current location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Save / Confirm Handler
  const handleTriggerSave = () => {
    const lat = locationData?.lat !== undefined && locationData?.lat !== null ? Number(locationData.lat) : null;
    const lng = locationData?.lng !== undefined && locationData?.lng !== null ? Number(locationData.lng) : null;

    if (lat === null || isNaN(lat) || lng === null || isNaN(lng)) {
      setGeoError('Please select your facility location before saving.');
      return;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setGeoError('Selected coordinates are out of valid range (-90 to 90 lat, -180 to 180 lng).');
      return;
    }

    setConfirmed(true);
    setGeoError(null);
    if (onSave) {
      onSave({
        ...locationData,
        lat,
        lng,
        latitude: lat,
        longitude: lng,
        confirmed: true,
      });
    } else if (onConfirm) {
      onConfirm({
        ...locationData,
        lat,
        lng,
        latitude: lat,
        longitude: lng,
        confirmed: true,
      });
    }
  };

  return (
    <div className="space-y-3">
      {/* Search Input Container */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            disabled={disabled || isSaving}
            value={searchQuery}
            onChange={handleSearchChange}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder={placeholder}
            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium transition-all"
          />
          {isSearching && (
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600 absolute right-3.5" />
          )}
        </div>

        {/* Autocomplete Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
            {suggestions.map((item, idx) => (
              <button
                key={item.placeId || idx}
                type="button"
                onClick={() => handleSelectSuggestion(item)}
                className="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 dark:hover:bg-slate-700/60 flex items-start gap-2.5 transition-colors border-b border-slate-100 dark:border-slate-700/50 last:border-0 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                    {item.mainText || item.description}
                  </p>
                  {item.secondaryText && (
                    <p className="text-[11px] text-slate-400 truncate">
                      {item.secondaryText}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Geolocation Button & Status */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          disabled={disabled || isGeolocating || isSaving}
          onClick={handleUseCurrentLocation}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all disabled:opacity-50 cursor-pointer"
        >
          {isGeolocating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Navigation className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          )}
          <span>{isGeolocating ? 'Acquiring GPS Position...' : 'Use My Current Location'}</span>
        </button>

        {isReverseGeocoding && (
          <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin text-emerald-500" /> Resolving address...
          </span>
        )}
      </div>

      {/* Geolocation / Validation Error Alert */}
      {geoError && (
        <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl flex items-start gap-2 text-xs text-rose-800 dark:text-rose-300">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{geoError}</span>
        </div>
      )}

      {/* Success Notification */}
      {saveSuccessMessage && (
        <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveSuccessMessage}</span>
        </div>
      )}

      {/* Interactive Map Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 shadow-inner">
        <div
          ref={mapContainerRef}
          style={{ height: '260px', width: '100%' }}
          className="z-10"
        />

        {/* Map Overlay Badge */}
        <div className="absolute top-2.5 right-2.5 z-20 pointer-events-none">
          <span className="text-[10px] font-bold px-2.5 py-1 bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 rounded-md backdrop-blur-sm border border-slate-200/60 dark:border-slate-700/60 shadow-sm">
            {hasCoords ? 'Drag pin or click map to reposition' : 'Click map to place facility pin'}
          </span>
        </div>
      </div>

      {/* Selected Coordinates Readout & Save Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
              {locationData?.address || (hasCoords ? 'Pin placed on map' : 'Facility location not set')}
            </p>
          </div>
          {hasCoords ? (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 pl-5.5">
              Latitude: <span className="font-bold text-slate-900 dark:text-white">{Number(locationData.lat).toFixed(5)}</span> | Longitude: <span className="font-bold text-slate-900 dark:text-white">{Number(locationData.lng).toFixed(5)}</span>
            </p>
          ) : (
            <p className="text-[11px] text-slate-400 pl-5.5">
              No coordinates stored. Search for your address or click the map above.
            </p>
          )}
        </div>

        {(onSave || onConfirm) && (
          <button
            type="button"
            disabled={disabled || isSaving}
            onClick={handleTriggerSave}
            className="shrink-0 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-md shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaving ? 'Saving Location...' : (saveButtonText || 'Save Location')}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default LocationPicker;
