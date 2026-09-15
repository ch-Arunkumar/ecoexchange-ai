import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '@/context/SocketContext';
import { dealService } from '@/services/dealService';

export const useDealRealtime = (dealId) => {
  const { socket, isConnected, joinDeal, leaveDeal } = useSocket();
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDeal = useCallback(async () => {
    if (!dealId) return;
    try {
      const res = await dealService.getDealById(dealId);
      const data = res.data || res;
      setDeal(data);
      setError(null);
    } catch (err) {
      console.warn('Failed to fetch deal:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  // Initial fetch and offline fallback polling
  useEffect(() => {
    fetchDeal();

    let pollInterval = null;
    if (!isConnected && dealId) {
      pollInterval = setInterval(() => {
        fetchDeal();
      }, 30000);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [fetchDeal, isConnected, dealId]);

  // Room Subscription Lifecycle
  useEffect(() => {
    if (dealId) {
      joinDeal(dealId);
    }

    return () => {
      if (dealId) leaveDeal(dealId);
    };
  }, [dealId, joinDeal, leaveDeal]);

  // Real-time status update listener
  useEffect(() => {
    if (!socket || !dealId) return;

    const handleStatusChanged = (payload) => {
      const updatedDealId = payload.dealId || payload.id;
      if (String(updatedDealId) === String(dealId)) {
        console.log(`🚚 [Real-Time Deal] Status changed for Deal #${dealId} ->`, payload.status || payload.deal_status);
        if (payload.deal) {
          setDeal(payload.deal);
        } else {
          setDeal((prev) => (prev ? { ...prev, ...payload, status: payload.canonicalStatus || payload.status, deal_status: payload.status } : payload));
        }
      }
    };

    socket.on('deal:status_changed', handleStatusChanged);
    socket.on('deal:status-updated', handleStatusChanged);

    return () => {
      socket.off('deal:status_changed', handleStatusChanged);
      socket.off('deal:status-updated', handleStatusChanged);
    };
  }, [socket, dealId]);

  return {
    deal,
    loading,
    error,
    refresh: fetchDeal,
  };
};

export default useDealRealtime;
