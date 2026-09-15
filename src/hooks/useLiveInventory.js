import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '@/context/SocketContext';
import { API_BASE_URL } from '@/services/api';

export const useLiveInventory = (initialFilters = {}) => {
  const { socket, isConnected } = useSocket();
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMaterials = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/materials`);
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json.data) ? json.data : [];
        setMaterials(list);
      }
    } catch (err) {
      console.warn('Failed to fetch materials feed:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch and offline fallback polling
  useEffect(() => {
    fetchMaterials();

    let pollInterval = null;
    if (!isConnected) {
      pollInterval = setInterval(() => {
        fetchMaterials();
      }, 30000);
    }

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [fetchMaterials, isConnected]);

  // Real-time material:created listener
  useEffect(() => {
    if (!socket) return;

    const handleMaterialCreated = (newMaterial) => {
      console.log('📦 [Live Feed] New material listed:', newMaterial.materialName || newMaterial.title);
      setMaterials((prev) => {
        const id = newMaterial.materialId || newMaterial.id;
        const exists = prev.some((m) => String(m.id) === String(id));
        if (exists) return prev;

        const normalized = {
          id: id,
          title: newMaterial.materialName || newMaterial.title,
          category: newMaterial.category,
          quantity: newMaterial.quantity,
          unit: newMaterial.unit || 'Tons',
          price: newMaterial.price,
          city: newMaterial.location || newMaterial.city,
          latitude: newMaterial.latitude,
          longitude: newMaterial.longitude,
          images: newMaterial.images || [],
          image: newMaterial.images?.[0] || newMaterial.image || null,
          created_at: newMaterial.createdAt || new Date().toISOString(),
          status: 'Active',
          availability: 'Available',
        };

        return [normalized, ...prev];
      });
    };

    socket.on('material:created', handleMaterialCreated);

    return () => {
      socket.off('material:created', handleMaterialCreated);
    };
  }, [socket]);

  return {
    materials,
    loading,
    refresh: fetchMaterials,
  };
};

export default useLiveInventory;
