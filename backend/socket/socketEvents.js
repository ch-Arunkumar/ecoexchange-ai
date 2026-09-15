const { getIO } = require('./socketServer');

/**
 * Emit material:created to public feed:materials
 */
const emitMaterialCreated = (materialData) => {
  try {
    const io = getIO();
    const payload = {
      materialId: materialData.id || materialData.materialId,
      manufacturerId: materialData.company_id || materialData.manufacturerId || materialData.manufacturer_id,
      materialName: materialData.title || materialData.materialName,
      quantity: materialData.quantity,
      unit: materialData.unit || 'Tons',
      category: materialData.category,
      price: materialData.price,
      location: materialData.city || materialData.location || materialData.location_address,
      latitude: materialData.latitude,
      longitude: materialData.longitude,
      carbonSavingsPerUnit: materialData.carbon_saving,
      images: materialData.images || (materialData.image ? [materialData.image] : []),
      createdAt: materialData.created_at || new Date().toISOString(),
    };

    io.to('feed:materials').emit('material:created', payload);
    io.emit('feed:materials:updated', payload);
    console.log(`📡 [Socket.IO] Broadcasted material:created #${payload.materialId} (${payload.materialName})`);
  } catch (err) {
    console.warn('⚠️ Socket emitMaterialCreated notice:', err.message);
  }
};

/**
 * Emit requirement:created to public feed:requirements
 */
const emitRequirementCreated = (requirementData) => {
  try {
    const io = getIO();
    const payload = {
      requirementId: requirementData.id || requirementData.requirementId,
      buyerId: requirementData.buyer_id || requirementData.buyerId,
      materialName: requirementData.title || requirementData.materialName,
      requiredQuantity: requirementData.quantity || requirementData.requiredQuantity,
      unit: requirementData.unit || 'Tons',
      category: requirementData.category,
      budget: requirementData.target_price || requirementData.budget,
      location: requirementData.location || requirementData.city,
      createdAt: requirementData.created_at || new Date().toISOString(),
    };

    io.to('feed:requirements').emit('requirement:created', payload);
    io.emit('feed:requirements:updated', payload);
    console.log(`📡 [Socket.IO] Broadcasted requirement:created #${payload.requirementId} (${payload.materialName})`);
  } catch (err) {
    console.warn('⚠️ Socket emitRequirementCreated notice:', err.message);
  }
};

/**
 * Emit match:detected to target users (Buyer & Manufacturer) when score >= 80
 */
const emitMatchDetected = (buyerId, manufacturerId, matchData) => {
  try {
    const io = getIO();
    const score = Number(matchData.score || matchData.compatibilityScore || matchData.overallScore || 0);

    if (score < 80) {
      return; // Only emit for high-compatibility matches >= 80
    }

    const payload = {
      matchId: matchData.matchId || `match_${Date.now()}`,
      listingId: matchData.listingId || matchData.materialId || matchData.material_id,
      requirementId: matchData.requirementId || matchData.buyer_request_id,
      score: score,
      matchLevel: matchData.matchLevel || 'High Compatibility',
      materialName: matchData.materialName || matchData.title,
      carbonSavings: matchData.carbonSavings || matchData.co2AvoidanceKg || null,
      estimatedSavings: matchData.estimatedSavings || null,
      timestamp: new Date().toISOString(),
    };

    if (buyerId) {
      io.to(`user:${buyerId}`).emit('match:detected', payload);
    }
    if (manufacturerId && String(manufacturerId) !== String(buyerId)) {
      io.to(`user:${manufacturerId}`).emit('match:detected', payload);
    }

    console.log(`🎯 [Socket.IO] Emitted match:detected (Score: ${score}%) to Buyer #${buyerId} & Manufacturer #${manufacturerId}`);
  } catch (err) {
    console.warn('⚠️ Socket emitMatchDetected notice:', err.message);
  }
};

/**
 * Emit deal:status_changed to deal room and participant user rooms
 */
const emitDealStatusChanged = (dealId, statusPayload, participantUserIds = []) => {
  try {
    const io = getIO();
    const payload = {
      dealId: dealId,
      dealNumber: statusPayload.deal_number || statusPayload.dealNumber || `DEAL-2026-${dealId}`,
      status: statusPayload.status || statusPayload.deal_status,
      canonicalStatus: statusPayload.canonical_status || statusPayload.status,
      updatedBy: statusPayload.updatedBy || null,
      escrowState: statusPayload.payment_status || 'Pending',
      shipmentStatus: statusPayload.shipment_status || statusPayload.status,
      timestamp: new Date().toISOString(),
      deal: statusPayload,
    };

    // Broadcast to deal room
    io.to(`deal:${dealId}`).emit('deal:status_changed', payload);
    io.to(`deal:${dealId}`).emit('deal:status-updated', statusPayload);

    // Also broadcast to individual participant user channels
    if (Array.isArray(participantUserIds)) {
      participantUserIds.filter(Boolean).forEach((uid) => {
        io.to(`user:${uid}`).emit('deal:status_changed', payload);
        io.to(`user:${uid}`).emit('deal:status-updated', statusPayload);
      });
    }

    console.log(`🚚 [Socket.IO] Broadcasted deal:status_changed for Deal #${dealId} -> Status: ${payload.status}`);
  } catch (err) {
    console.warn('⚠️ Socket emitDealStatusChanged notice:', err.message);
  }
};

/**
 * Emit esg:metric_updated to all connected clients
 */
const emitEsgMetricUpdated = (esgPayload) => {
  try {
    const io = getIO();
    const payload = {
      totalCarbonOffsetKg: esgPayload.totalCarbonOffsetKg || (esgPayload.platformCo2Saved ? esgPayload.platformCo2Saved * 1000 : 0),
      totalCarbonOffsetTons: esgPayload.platformCo2Saved || 0,
      totalDivertedTonnes: esgPayload.platformWasteDiverted || 0,
      totalWaterSavedLiters: esgPayload.platformWaterSaved || 0,
      liveTransactionsCount: esgPayload.completedExchanges || 0,
      timestamp: new Date().toISOString(),
    };

    io.emit('esg:metric_updated', payload);
    console.log(`🌱 [Socket.IO] Broadcasted esg:metric_updated: ${payload.totalDivertedTonnes} Tons Diverted, ${payload.liveTransactionsCount} Deals.`);
  } catch (err) {
    console.warn('⚠️ Socket emitEsgMetricUpdated notice:', err.message);
  }
};

/**
 * Send persistent notification to target user
 */
const sendNotificationToUser = (userId, notificationData) => {
  try {
    const io = getIO();
    const userRoom = `user:${userId}`;
    io.to(userRoom).emit('notification_created', notificationData);
  } catch (err) {
    console.warn('Socket notification emission failed:', err.message);
  }
};

/**
 * Emit request status update
 */
const emitRequestStatusUpdate = (userId, payload) => {
  try {
    const io = getIO();
    const userRoom = `user:${userId}`;
    io.to(userRoom).emit('request:status-updated', payload);
  } catch (err) {
    console.warn('Socket request:status-updated emission failed:', err.message);
  }
};

/**
 * Emit deal created event
 */
const emitDealCreated = (userId, dealData) => {
  try {
    const io = getIO();
    const userRoom = `user:${userId}`;
    io.to(userRoom).emit('deal:created', dealData);
    io.to(userRoom).emit('deal.created', dealData);
  } catch (err) {
    console.warn('Socket deal:created emission failed:', err.message);
  }
};

/**
 * Emit deal status update (legacy wrapper around emitDealStatusChanged)
 */
const emitDealStatusUpdate = (userId, dealData) => {
  try {
    const io = getIO();
    const userRoom = `user:${userId}`;
    io.to(userRoom).emit('deal:status-updated', dealData);
    io.to(userRoom).emit('deal.status_updated', dealData);
  } catch (err) {
    console.warn('Socket deal:status-updated emission failed:', err.message);
  }
};

/**
 * Broadcast chat message across conversation & deal rooms
 */
const broadcastChatMessage = (conversationId, messageData, receiverId = null) => {
  try {
    const io = getIO();
    const payload = { conversationId: conversationId.toString(), ...messageData };
    
    // Emit to conversation room
    io.to(`conversation:${conversationId}`).emit('chat:message_received', payload);
    io.to(conversationId.toString()).emit('message_received', payload);
    io.to(conversationId.toString()).emit('new_message', payload);
    
    // Direct emission to receiver personal room
    if (receiverId) {
      io.to(`user:${receiverId}`).emit('chat:message_received', payload);
      io.to(`user:${receiverId}`).emit('message_received', payload);
      io.to(`user:${receiverId}`).emit('new_message', payload);
    }
  } catch (err) {
    console.warn('Socket message emission failed:', err.message);
  }
};

/**
 * Broadcast payment profile / QR code update to affected deal rooms and user rooms
 */
const emitPaymentProfileUpdated = (companyId, profileData, affectedDeals = [], participantUserIds = []) => {
  try {
    const io = getIO();
    const payload = {
      companyId: Number(companyId),
      profile: profileData,
      qrImageUrl: profileData?.qrImageUrl || null,
      upiId: profileData?.upiId || null,
      displayName: profileData?.displayName || null,
      businessPaymentName: profileData?.businessPaymentName || null,
      paymentInstructions: profileData?.paymentInstructions || null,
      isConfigured: Boolean(profileData?.upiId || profileData?.qrImageUrl),
      timestamp: new Date().toISOString(),
    };

    // 1. Emit general/profile events
    io.emit('payment:profile_updated', payload);
    io.emit('payment:qr_updated', payload);

    // 2. Emit to affected deal rooms
    if (Array.isArray(affectedDeals)) {
      affectedDeals.forEach((dealItem) => {
        const dId = dealItem.id || dealItem.dealId || dealItem;
        const dealRoom = `deal:${dId}`;
        const dealPayload = {
          dealId: dId,
          paymentSnapshot: {
            manufacturerName: profileData?.businessPaymentName || profileData?.displayName || 'Manufacturer Partner',
            upiId: profileData?.upiId || null,
            displayName: profileData?.displayName || null,
            qrImageUrl: profileData?.qrImageUrl || null,
            paymentInstructions: profileData?.paymentInstructions || 'Pay only the exact amount shown inside the Deal.',
            isConfigured: Boolean(profileData?.upiId || profileData?.qrImageUrl),
            updatedAt: new Date().toISOString(),
          },
          ...payload,
        };
        io.to(dealRoom).emit('deal:payment_updated', dealPayload);
        io.to(dealRoom).emit('deal:status-updated', dealPayload);
        io.to(dealRoom).emit('payment:qr_updated', dealPayload);
        console.log(`📡 [Socket.IO] Broadcasted payment QR update to Deal room #${dId}`);
      });
    }

    // 3. Emit to specific participant user channels
    if (Array.isArray(participantUserIds)) {
      participantUserIds.filter(Boolean).forEach((uid) => {
        io.to(`user:${uid}`).emit('payment:profile_updated', payload);
        io.to(`user:${uid}`).emit('payment:qr_updated', payload);
      });
    }

    console.log(`💳 [Socket.IO] Broadcasted payment profile/QR update for Company #${companyId}`);
  } catch (err) {
    console.warn('⚠️ Socket emitPaymentProfileUpdated notice:', err.message);
  }
};

module.exports = {
  emitMaterialCreated,
  emitRequirementCreated,
  emitMatchDetected,
  emitDealStatusChanged,
  emitEsgMetricUpdated,
  sendNotificationToUser,
  emitRequestStatusUpdate,
  emitDealCreated,
  emitDealStatusUpdate,
  broadcastChatMessage,
  emitPaymentProfileUpdated,
};

