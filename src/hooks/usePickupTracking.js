import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';
import { API_BASE_URL } from '@/services/api';

export const usePickupTracking = (dealId) => {
  const { socket, isConnected, joinDeal, leaveDeal } = useSocket();
  const [trackingState, setTrackingState] = useState(null);
  const [loading, setLoading] = useState(true);
  const lastLocationEmitRef = useRef(0);

  const fetchTrackingState = useCallback(async () => {
    if (!dealId) return;
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/deals/${dealId}/tracking`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.ok) {
        const json = await res.json();
        setTrackingState(json.data || json);
      }
    } catch (err) {
      console.warn('Failed to fetch tracking state:', err.message);
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  // Initial fetch and offline fallback polling
  useEffect(() => {
    fetchTrackingState();

    let pollInterval = null;
    if (!isConnected && dealId) {
      pollInterval = setInterval(() => {
        fetchTrackingState();
      }, 30000);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [fetchTrackingState, isConnected, dealId]);

  // Join Deal Room for tracking coordinates
  useEffect(() => {
    if (dealId) {
      joinDeal(dealId);
    }

    return () => {
      if (dealId) leaveDeal(dealId);
    };
  }, [dealId, joinDeal, leaveDeal]);

  // Real-time location stream listener
  useEffect(() => {
    if (!socket || !dealId) return;

    const handleLocationUpdate = (data) => {
      if (String(data.dealId) === String(dealId)) {
        setTrackingState((prev) => ({
          ...prev,
          currentLatitude: data.latitude,
          currentLongitude: data.longitude,
          speed: data.speed,
          heading: data.heading,
          lastLocationUpdate: data.timestamp || new Date().toISOString(),
          distanceKm: data.distanceKm !== undefined ? data.distanceKm : prev?.distanceKm,
          distanceText: data.distanceText || prev?.distanceText,
          durationText: data.durationText || prev?.durationText,
          isLive: true,
          trackingStatus: 'SHARING',
        }));
      }
    };

    const handleTrackingStopped = (data) => {
      if (String(data.dealId) === String(dealId)) {
        setTrackingState((prev) => ({
          ...prev,
          isLive: false,
          trackingStatus: 'COMPLETED',
        }));
      }
    };

    socket.on('pickup_location_updated', handleLocationUpdate);
    socket.on('pickup_tracking_stopped', handleTrackingStopped);

    return () => {
      socket.off('pickup_location_updated', handleLocationUpdate);
      socket.off('pickup_tracking_stopped', handleTrackingStopped);
    };
  }, [socket, dealId]);

  // Client-side rate-limited location emitter (max 1 per 2 seconds)
  const emitLocation = useCallback(
    (coords) => {
      if (!socket || !isConnected || !dealId) return false;

      const now = Date.now();
      if (now - lastLocationEmitRef.current < 2000) {
        return false; // Rate limited
      }

      lastLocationEmitRef.current = now;
      socket.emit('update_pickup_location', {
        dealId,
        latitude: coords.latitude,
        longitude: coords.longitude,
        speed: coords.speed || null,
        heading: coords.heading || null,
      });
      return true;
    },
    [socket, isConnected, dealId]
  );

  const stopTracking = useCallback(() => {
    if (socket && isConnected && dealId) {
      socket.emit('stop_pickup_tracking', { dealId });
    }
  }, [socket, isConnected, dealId]);

  return {
    trackingState,
    loading,
    emitLocation,
    stopTracking,
    refresh: fetchTrackingState,
  };
};

export default usePickupTracking;
