import React, { createContext, useContext, useState, useEffect } from 'react';
import { buyerRequestService } from '@/services/buyerRequestService';

import { useAuth } from '@/context/AuthContext';

const BuyerRequirementsContext = createContext(null);

export const BuyerRequirementsProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const role = (user?.role?.name || user?.role || '').toLowerCase();
    if (isAuthenticated && (role === 'buyer' || role === 'manufacturer' || role === 'admin' || role === 'administrator')) {
      fetchRequirements();
    } else {
      setRequirements([]);
      setLoading(false);
    }
  }, [user, isAuthenticated]);

  const formatDate = (val) => {
    if (!val) return '';
    try {
      const d = new Date(val);
      return isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
    } catch (e) {
      return '';
    }
  };

  const mapApiReq = (r) => {
    // Handle Supabase join objects: material may be {title: "..."} instead of a string
    const materialStr = typeof r.material === 'object' && r.material !== null
      ? r.material.title || 'Industrial Requirement'
      : r.material || '';

    return {
      id: String(r.id),
      rawId: r.id,
      dealId: r.deal_id || null,
      dealNumber: r.deal_number || null,
      materialName: r.title || r.material_title || materialStr || r.materialName || 'Industrial Requirement',
      category: r.category || 'Plastics',
      materialType: r.material_type || r.category || 'Feedstock Requirement',
      requiredQuantity: r.requested_quantity || r.requiredQuantity || 0,
      unit: r.unit || 'Tons',
      budget: r.offer_price !== null && r.offer_price !== undefined ? `₹${parseFloat(r.offer_price).toLocaleString('en-IN')}` : 'Price on request',
      rawBudget: r.offer_price !== null && r.offer_price !== undefined ? parseFloat(r.offer_price) : null,
      preferredQuality: r.quality || r.preferred_quality || r.preferredQuality || 'Grade A',
      preferredLocation: r.preferred_location || r.city || '',
      requiredBefore: r.preferred_pickup_date || r.requiredBefore || '',
      description: r.message || r.description || 'Requirement registered via EcoExchange platform.',
      additionalNotes: r.additional_notes || r.additionalNotes || '',
      priority: r.priority || 'Medium',
      status: r.status || 'Pending',
      createdAt: formatDate(r.created_at) || formatDate(Date.now()),
      updatedAt: formatDate(r.updated_at) || formatDate(Date.now()),
      aiMatchScore: r.ai_match_score || null,
      matchedManufacturers: r.matched_manufacturers || [],
      recommendedMaterials: r.recommended_materials || [],
      recommendationReason: r.recommendation_reason || [],
      consistencyWarning: r.consistency_warning || null,
    };
  };

  const fetchRequirements = async () => {
    setLoading(true);
    setError(null);
    try {
      const role = (user?.role?.name || user?.role || '').toLowerCase();
      let res;
      if (role === 'manufacturer') {
        res = await buyerRequestService.getIncomingRequests();
      } else if (role === 'admin' || role === 'administrator') {
        res = await buyerRequestService.getAllRequests();
      } else {
        res = await buyerRequestService.getMyRequests();
      }
      const rawData = res.data || res || [];
      const formatted = Array.isArray(rawData) ? rawData.map(mapApiReq) : [];
      setRequirements(formatted);
    } catch (err) {
      const msg = typeof err === 'string' ? err : err?.message || 'Failed to fetch buyer requirements from database.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const addRequirement = async (reqData) => {
    try {
      const numericPrice = typeof reqData.budget === 'number'
        ? reqData.budget
        : parseFloat(String(reqData.budget || '').replace(/[^0-9.]/g, '')) || 0;

      const payload = {
        title: reqData.materialName,
        materialName: reqData.materialName,
        category: reqData.category,
        requestedQuantity: parseFloat(reqData.requiredQuantity) || 1,
        unit: reqData.unit || 'Tons',
        quality: reqData.preferredQuality || 'Grade A',
        priority: reqData.priority || 'Medium',
        offerPrice: numericPrice,
        message: reqData.description,
        preferredPickupDate: reqData.requiredBefore,
      };

      const res = await buyerRequestService.createRequest(payload);
      const newReq = mapApiReq(res.data || res);
      setRequirements((prev) => [newReq, ...prev]);
      return newReq;
    } catch (err) {
      throw err;
    }
  };

  const updateRequirement = async (id, updatedFields) => {
    try {
      const numericPrice = typeof updatedFields.budget === 'number'
        ? updatedFields.budget
        : parseFloat(String(updatedFields.budget || '').replace(/[^0-9.]/g, '')) || 0;

      const payload = {
        title: updatedFields.materialName,
        materialName: updatedFields.materialName,
        category: updatedFields.category,
        requestedQuantity: updatedFields.requiredQuantity ? parseFloat(updatedFields.requiredQuantity) : undefined,
        unit: updatedFields.unit,
        quality: updatedFields.preferredQuality,
        priority: updatedFields.priority,
        offerPrice: numericPrice,
        message: updatedFields.description,
        status: updatedFields.status,
      };

      const res = await buyerRequestService.updateRequest(id, payload);
      const updatedReq = mapApiReq(res.data || res);
      setRequirements((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updatedReq } : item))
      );
    } catch (err) {
      throw err;
    }
  };

  const deleteRequirement = async (id) => {
    try {
      await buyerRequestService.deleteRequest(id);
    } catch (err) {
      console.warn('Backend delete note (item may already be deleted):', err);
    } finally {
      setRequirements((prev) => prev.filter((item) => String(item.id) !== String(id)));
    }
  };


  const duplicateRequirement = async (id) => {
    const target = requirements.find((r) => r.id === id);
    if (!target) return;
    return await addRequirement({
      ...target,
      materialName: `${target.materialName} (Copy)`,
      status: 'Open',
    });
  };

  const markCompleted = async (id) => {
    await updateRequirement(id, { status: 'Completed' });
  };

  return (
    <BuyerRequirementsContext.Provider
      value={{
        requirements,
        loading,
        error,
        fetchRequirements,
        fetchRequirements,
        refreshRequirements: fetchRequirements,
        addRequirement,
        updateRequirement,
        deleteRequirement,
        duplicateRequirement,
        markCompleted,
      }}
    >
      {children}
    </BuyerRequirementsContext.Provider>
  );
};

export const useBuyerRequirements = () => {
  const context = useContext(BuyerRequirementsContext);
  if (!context) {
    throw new Error('useBuyerRequirements must be used within a BuyerRequirementsProvider');
  }
  return context;
};

export default BuyerRequirementsProvider;

