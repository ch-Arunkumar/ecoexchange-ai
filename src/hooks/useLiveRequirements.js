import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '@/context/SocketContext';
import { buyerRequestService } from '@/services/buyerRequestService';

export const useLiveRequirements = () => {
  const { socket, isConnected } = useSocket();
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequirements = useCallback(async () => {
    try {
      const res = await buyerRequestService.getRequests();
      const list = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
      setRequirements(list);
    } catch (err) {
      console.warn('Failed to fetch requirements feed:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch & offline fallback polling
  useEffect(() => {
    fetchRequirements();

    let pollInterval = null;
    if (!isConnected) {
      pollInterval = setInterval(() => {
        fetchRequirements();
      }, 30000);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [fetchRequirements, isConnected]);

  // Real-time requirement:created listener
  useEffect(() => {
    if (!socket) return;

    const handleRequirementCreated = (newReq) => {
      console.log('📋 [Live Feed] New requirement published:', newReq.materialName);
      setRequirements((prev) => {
        const id = newReq.requirementId || newReq.id;
        const exists = prev.some((r) => String(r.id) === String(id));
        if (exists) return prev;

        const normalized = {
          id: id,
          title: newReq.materialName,
          category: newReq.category,
          requested_quantity: newReq.requiredQuantity,
          quantity: newReq.requiredQuantity,
          unit: newReq.unit || 'Tons',
          offer_price: newReq.budget,
          budget: newReq.budget,
          location: newReq.location,
          status: 'Pending',
          created_at: newReq.createdAt || new Date().toISOString(),
        };

        return [normalized, ...prev];
      });
    };

    socket.on('requirement:created', handleRequirementCreated);

    return () => {
      socket.off('requirement:created', handleRequirementCreated);
    };
  }, [socket]);

  return {
    requirements,
    loading,
    refresh: fetchRequirements,
  };
};

export default useLiveRequirements;
