const { supabase } = require('../config/postgres');
const socketEvents = require('../socket/socketEvents');
const crypto = require('crypto');

// Synchronized pickup store
const pickupStore = new Map();

class PickupConfirmationService {
  hashOTP(otp) {
    return crypto.createHash('sha256').update(String(otp).trim()).digest('hex');
  }

  async _getDeal(dealId) {
    if (!dealId) return null;
    if (supabase) {
      try {
        const { data: deal } = await supabase.from('deals').select('*').eq('id', Number(dealId)).single();
        if (deal) return deal;
      } catch (e) {}
    }
    try {
      const paymentService = require('./paymentService');
      const memDeal = await paymentService._getDeal(dealId);
      if (memDeal) return memDeal;
    } catch (e) {}
    return null;
  }

  async generatePickupOTP(dealId, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal not found');

    const isBuyer = String(deal.buyer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isBuyer && !isAdmin) {
      throw new Error('Unauthorized: Only the authenticated buyer can receive the pickup verification OTP.');
    }

    const rawOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = this.hashOTP(rawOtp);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const confirmationRecord = {
      id: pickupStore.size + 1,
      deal_id: deal.id,
      otp_hash: otpHash,
      expires_at: expiresAt,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    pickupStore.set(deal.id, confirmationRecord);

    return {
      otp: rawOtp,
      expiresAt,
      message: 'Single-use pickup verification OTP generated successfully. Valid for 30 minutes.',
    };
  }

  async confirmVehicleArrival(dealId, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal not found');

    let userCompanyId = user.company_id || user.companyId;
    if (!userCompanyId && user.id && supabase) {
      try {
        const { data: u } = await supabase.from('users').select('company_id').eq('id', user.id).single();
        if (u?.company_id) userCompanyId = u.company_id;
      } catch (e) {}
    }

    const isSeller =
      (userCompanyId && String(deal.seller_company) === String(userCompanyId)) ||
      String(deal.seller_id) === String(user.id) ||
      String(deal.manufacturer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isSeller && !isAdmin) {
      throw new Error('Unauthorized: Only the manufacturer or administrator can confirm vehicle arrival.');
    }

    await supabase
      .from('deals')
      .update({
        deal_status: 'VEHICLE_ARRIVED',
        shipment_status: 'Vehicle Arrived',
      })
      .eq('id', deal.id);

    try {
      const paymentService = require('./paymentService');
      await paymentService._updateDeal(deal.id, {
        deal_status: 'VEHICLE_ARRIVED',
        shipment_status: 'Vehicle Arrived',
      });
    } catch (e) {}

    const rec = pickupStore.get(deal.id) || { deal_id: deal.id };
    rec.arrival_confirmed_at = new Date().toISOString();
    rec.arrival_confirmed_by = user.id;
    rec.status = 'ARRIVED';
    pickupStore.set(deal.id, rec);

    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: 'VEHICLE_ARRIVED',
      status: 'VEHICLE_ARRIVED',
      canonical_status: 'VEHICLE_ARRIVED',
      pickup_status: 'ARRIVED',
      shipment_status: 'Vehicle Arrived',
    }, [deal.buyer_id, deal.seller_id, deal.manufacturer_id, user.id]);

    return {
      success: true,
      dealStatus: 'VEHICLE_ARRIVED',
      pickupStatus: 'ARRIVED',
      message: 'Vehicle arrival confirmed at manufacturer facility.',
    };
  }

  async confirmMaterialLoaded(dealId, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal not found');

    let userCompanyId = user.company_id || user.companyId;
    if (!userCompanyId && user.id) {
      const { data: u } = await supabase.from('users').select('company_id').eq('id', user.id).single();
      if (u?.company_id) userCompanyId = u.company_id;
    }

    const isSeller =
      (userCompanyId && String(deal.seller_company) === String(userCompanyId)) ||
      String(deal.seller_id) === String(user.id) ||
      String(deal.manufacturer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isSeller && !isAdmin) {
      throw new Error('Unauthorized: Only the manufacturer or administrator can confirm material loading.');
    }

    await supabase
      .from('deals')
      .update({
        deal_status: 'MATERIAL_LOADED',
        shipment_status: 'Material Loaded',
      })
      .eq('id', deal.id);

    try {
      const paymentService = require('./paymentService');
      await paymentService._updateDeal(deal.id, {
        deal_status: 'MATERIAL_LOADED',
        shipment_status: 'Material Loaded',
      });
    } catch (e) {}

    const rec = pickupStore.get(deal.id) || { deal_id: deal.id };
    rec.material_loaded_at = new Date().toISOString();
    rec.material_loaded_by = user.id;
    rec.status = 'LOADED';
    pickupStore.set(deal.id, rec);

    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: 'MATERIAL_LOADED',
      status: 'MATERIAL_LOADED',
      canonical_status: 'MATERIAL_LOADED',
      pickup_status: 'MATERIAL_LOADED',
      shipment_status: 'Material Loaded',
    }, [deal.buyer_id, deal.seller_id, deal.manufacturer_id, user.id]);

    return {
      success: true,
      dealStatus: 'MATERIAL_LOADED',
      pickupStatus: 'MATERIAL_LOADED',
      message: 'Material loading confirmed. Ready for Buyer OTP verification.',
    };
  }

  async verifyPickupOTP(dealId, otp, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal not found');

    let userCompanyId = user.company_id || user.companyId;
    if (!userCompanyId && user.id) {
      const { data: u } = await supabase.from('users').select('company_id').eq('id', user.id).single();
      if (u?.company_id) userCompanyId = u.company_id;
    }

    const isSeller =
      (userCompanyId && String(deal.seller_company) === String(userCompanyId)) ||
      String(deal.seller_id) === String(user.id) ||
      String(deal.manufacturer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isSeller && !isAdmin) {
      throw new Error('Unauthorized: Only the manufacturer or administrator can verify the pickup OTP. Buyers must provide the OTP to the seller.');
    }

    const targetConfirmation = pickupStore.get(deal.id);
    if (!targetConfirmation) {
      throw new Error('No active pickup OTP found for this deal. Buyer must generate OTP.');
    }

    if (new Date(targetConfirmation.expires_at) < new Date()) {
      throw new Error('Pickup OTP has expired. Buyer must generate a fresh OTP.');
    }

    const inputHash = this.hashOTP(otp);
    if (inputHash !== targetConfirmation.otp_hash) {
      throw new Error('Invalid Pickup OTP. Please check the 6-digit code with the buyer.');
    }

    // Strict Gate: Material Loading Verification
    const isLoaded = targetConfirmation.status === 'LOADED' || deal.shipment_status === 'Material Loaded' || deal.deal_status === 'MATERIAL_LOADED';
    if (!isLoaded) {
      throw new Error('Material loading required: Material must be physically loaded onto the transport vehicle before completing handover OTP verification.');
    }

    // Strict Gate: Payment Condition Verification (Must be PAYMENT_VERIFIED)
    const pStatus = (deal.payment_status || '').toUpperCase();
    const isPaid = pStatus === 'PAYMENT_VERIFIED';

    if (!isPaid) {
      const isPayOnPickup = (deal.payment_method || '').toUpperCase() === 'PAY_AT_PICKUP' || pStatus === 'PAYMENT_DUE_AT_PICKUP';
      if (isPayOnPickup) {
        throw new Error('Payment collection required: Pay at Pickup payment must be collected and confirmed as PAYMENT_VERIFIED before completing handover.');
      } else {
        throw new Error('Payment verification required: Direct payment must be confirmed as PAYMENT_VERIFIED before completing handover.');
      }
    }

    const now = new Date().toISOString();

    targetConfirmation.verified_at = now;
    targetConfirmation.verified_by = user.id;
    targetConfirmation.status = 'CONFIRMED';
    pickupStore.set(deal.id, targetConfirmation);

    const targetSettlement = ((deal.payment_status || '').toUpperCase() === 'PAYMENT_RECEIVED' || (deal.payment_status || '').toUpperCase() === 'PAYMENT_VERIFIED') ? 'ELIGIBLE' : 'RELEASED';

    await supabase
      .from('deals')
      .update({
        deal_status: 'COMPLETED',
        shipment_status: 'Pickup Confirmed',
        completed_at: now,
      })
      .eq('id', deal.id);

    try {
      const paymentService = require('./paymentService');
      await paymentService._updateDeal(deal.id, {
        deal_status: 'COMPLETED',
        shipment_status: 'Pickup Confirmed',
        completed_at: now,
      });
    } catch (e) {}

    if (deal.buyer_request_id) {
      try {
        await supabase
          .from('buyer_requests')
          .update({
            status: 'Completed',
            updated_at: now,
          })
          .eq('id', deal.buyer_request_id);
      } catch (rErr) {}
    }

    if (deal.material_id) {
      try {
        const { data: currentMat } = await supabase
          .from('materials')
          .select('id, quantity')
          .eq('id', deal.material_id)
          .single();
        if (currentMat && currentMat.quantity !== null) {
          const newQty = Math.max(0, Math.round((parseFloat(currentMat.quantity) - parseFloat(deal.quantity)) * 100) / 100);
          await supabase
            .from('materials')
            .update({
              quantity: newQty,
              ...(newQty <= 0 && { availability: 'Sold Out', status: 'Completed' }),
              updated_at: now,
            })
            .eq('id', deal.material_id);
        }
      } catch (mErr) {
        console.warn('⚠️ Inventory deduction notice:', mErr.message);
      }
    }

    const broadcastPayload = {
      deal_id: deal.id,
      id: deal.id,
      deal_number: deal.deal_number || `DEAL-2026-${deal.id}`,
      deal_status: 'COMPLETED',
      status: 'COMPLETED',
      canonical_status: 'COMPLETED',
      pickup_status: 'CONFIRMED',
      shipment_status: 'Pickup Confirmed',
      settlement_status: targetSettlement,
      completed_at: now,
    };

    const participantIds = [deal.buyer_id, deal.seller_id, deal.manufacturer_id, user.id].filter(Boolean);

    socketEvents.emitDealStatusChanged(deal.id, broadcastPayload, participantIds);

    try {
      if (deal.buyer_id) {
        await notificationService.createNotification({
          userId: deal.buyer_id,
          title: 'Material Handover Verified & Deal Completed',
          description: `Pickup OTP for Deal #${deal.deal_number || deal.id} was verified. Transaction is COMPLETED.`,
          type: 'DEAL_COMPLETED',
          priority: 'High',
        });
      }
    } catch (nErr) {}

    return {
      success: true,
      dealStatus: 'COMPLETED',
      pickupStatus: 'CONFIRMED',
      settlementStatus: targetSettlement,
      message: 'Pickup OTP verified successfully! Deal marked COMPLETED.',
    };
  }
}

module.exports = new PickupConfirmationService();
