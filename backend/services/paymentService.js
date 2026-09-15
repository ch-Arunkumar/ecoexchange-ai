const fs = require('fs');
const path = require('path');
const { supabase } = require('../config/postgres');
const socketEvents = require('../socket/socketEvents');
const auditService = require('./auditService');
const notificationService = require('./notificationService');

const PROFILES_FILE = path.join(__dirname, '..', 'data', 'manufacturer_payment_profiles.json');
const SNAPSHOTS_FILE = path.join(__dirname, '..', 'data', 'deal_payment_snapshots.json');

// Ensure data directory exists
try {
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
} catch (e) {}

const loadJsonMap = (filePath) => {
  const map = new Map();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      for (const [k, v] of Object.entries(parsed)) {
        map.set(Number(k) || k, v);
      }
    }
  } catch (e) {
    console.warn(`Could not load map from ${filePath}:`, e.message);
  }
  return map;
};

const saveJsonMap = (filePath, map) => {
  try {
    const obj = {};
    for (const [k, v] of map.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), 'utf8');
  } catch (e) {
    console.warn(`Could not save map to ${filePath}:`, e.message);
  }
};

// Authoritative synchronized stores (disk persisted + in-memory)
const paymentsStore = new Map();
const paymentSnapshotsStore = loadJsonMap(SNAPSHOTS_FILE);
const manufacturerProfilesStore = loadJsonMap(PROFILES_FILE);
const disputesStore = new Map();
const paymentActivityStore = new Map();
const inMemoryDealsStore = new Map();

class PaymentService {
  /**
   * Helper to resolve company ID for user (from JWT or database)
   */
  async _resolveCompanyId(user) {
    if (!user) return null;
    if (user.company_id || user.companyId) {
      return Number(user.company_id || user.companyId);
    }
    if (user.id && supabase) {
      try {
        const { data: u } = await supabase.from('users').select('company_id').eq('id', user.id).single();
        if (u?.company_id) {
          user.company_id = Number(u.company_id);
          user.companyId = Number(u.company_id);
          return Number(u.company_id);
        }
      } catch (e) {}
    }
    return null;
  }

  /**
   * Helper to resolve manufacturer's company ID for a deal record
   */
  async _resolveDealManufacturerCompanyId(deal) {
    if (!deal) return null;
    if (deal.seller_company || deal.seller_company_id) {
      return Number(deal.seller_company || deal.seller_company_id);
    }
    const mfgUserId = deal.seller_id || deal.manufacturer_id;
    if (mfgUserId && supabase) {
      try {
        const { data: u } = await supabase.from('users').select('company_id').eq('id', mfgUserId).single();
        if (u?.company_id) return Number(u.company_id);
      } catch (e) {}
    }
    if (deal.material_id && supabase) {
      try {
        const { data: m } = await supabase.from('materials').select('company_id').eq('id', deal.material_id).single();
        if (m?.company_id) return Number(m.company_id);
      } catch (e) {}
    }
    return null;
  }

  /**
   * Register a deal in memory (for tests or fast lookup)
   */
  registerDeal(deal) {
    if (!deal || !deal.id) return;
    inMemoryDealsStore.set(Number(deal.id), { ...deal });
  }

  /**
   * Get active payment method for a deal
   */
  getPaymentMethod(dealId) {
    const payment = paymentsStore.get(Number(dealId));
    return payment?.paymentMethod || null;
  }

  /**
   * Resilient Deal retrieval (Supabase + in-memory store)
   */
  async _getDeal(dealId) {
    if (!dealId) return null;
    const numId = Number(dealId);
    if (inMemoryDealsStore.has(numId)) {
      return inMemoryDealsStore.get(numId);
    }
    if (supabase) {
      try {
        const { data: deal, error } = await supabase
          .from('deals')
          .select('*')
          .eq('id', numId)
          .single();
        if (!error && deal) return deal;
      } catch (err) {}
    }
    return inMemoryDealsStore.get(numId) || null;
  }

  /**
   * Resilient Deal updates (safe column filtering)
   */
  async _updateDeal(dealId, updates) {
    const numId = Number(dealId);
    if (inMemoryDealsStore.has(numId)) {
      const existing = inMemoryDealsStore.get(numId);
      Object.assign(existing, updates);
      inMemoryDealsStore.set(numId, existing);
    }
    if (supabase) {
      try {
        const safeUpdates = {};
        const allowedCols = [
          'deal_status',
          'payment_status',
          'shipment_status',
          'completed_at',
          'total_amount',
          'subtotal',
          'gst_tax',
        ];
        for (const k of allowedCols) {
          if (updates[k] !== undefined) safeUpdates[k] = updates[k];
        }
        if (Object.keys(safeUpdates).length > 0) {
          await supabase.from('deals').update(safeUpdates).eq('id', numId);
        }
      } catch (err) {}
    }
  }

  /**
   * Helper to append to Deal Payment Activity Trail
   */
  logPaymentActivity(dealId, { actor, role, event, details = null }) {
    const list = paymentActivityStore.get(Number(dealId)) || [];
    const item = {
      id: list.length + 1,
      dealId: Number(dealId),
      actor: actor?.fullName || actor?.full_name || (role === 'BUYER' ? 'Buyer' : 'Manufacturer'),
      role,
      event,
      details,
      timestamp: new Date().toISOString(),
    };
    list.push(item);
    paymentActivityStore.set(Number(dealId), list);
    return item;
  }

  /**
   * Get payment activity trail for a Deal
   */
  getPaymentActivity(dealId) {
    return paymentActivityStore.get(Number(dealId)) || [];
  }

  /**
   * Retrieve Manufacturer's configured payment details (Profile Settings)
   */
  async getManufacturerProfile(companyId) {
    if (!companyId) return null;
    const numericId = Number(companyId);

    // 1. Check in-memory store
    if (manufacturerProfilesStore.has(numericId)) {
      return manufacturerProfilesStore.get(numericId);
    }

    // 2. Fetch from Supabase companies table
    if (supabase) {
      try {
        const { data: comp } = await supabase
          .from('companies')
          .select('id, company_name, upi_id, upi_display_name, qr_image_url, payment_instructions, business_payment_name')
          .eq('id', numericId)
          .single();

        if (comp && (comp.upi_id || comp.qr_image_url)) {
          const profile = {
            companyId: comp.id,
            upiId: comp.upi_id || null,
            displayName: comp.upi_display_name || comp.company_name || null,
            businessPaymentName: comp.business_payment_name || comp.company_name || null,
            qrImageUrl: comp.qr_image_url || null,
            paymentInstructions: comp.payment_instructions || 'Pay only the exact amount shown inside the Deal.',
            updatedAt: new Date().toISOString(),
          };
          manufacturerProfilesStore.set(numericId, profile);
          return profile;
        }
      } catch (err) {
        // Table columns might not exist yet; gracefully fallback
      }
    }

    return null;
  }

  /**
   * Save/Update Manufacturer's Payment Profile & Synchronize Active Deals
   */
  async saveManufacturerProfile(companyId, payload) {
    if (!companyId) throw new Error('Company ID is required to configure payment details.');
    const numericId = Number(companyId);

    const existing = manufacturerProfilesStore.get(numericId) || {};
    const resolvedQr =
      payload.qrImageUrl !== undefined && payload.qrImageUrl !== ''
        ? (payload.qrImageUrl ? String(payload.qrImageUrl).trim() : null)
        : existing.qrImageUrl || null;

    const profile = {
      companyId: numericId,
      upiId: payload.upiId ? String(payload.upiId).trim() : null,
      displayName: payload.displayName ? String(payload.displayName).trim() : null,
      businessPaymentName: payload.businessPaymentName ? String(payload.businessPaymentName).trim() : null,
      qrImageUrl: resolvedQr,
      paymentInstructions: payload.paymentInstructions
        ? String(payload.paymentInstructions).trim()
        : 'Pay only the exact amount shown inside the Deal.',
      updatedAt: new Date().toISOString(),
    };

    manufacturerProfilesStore.set(numericId, profile);
    saveJsonMap(PROFILES_FILE, manufacturerProfilesStore);

    // Persist to Supabase companies table if available
    if (supabase) {
      try {
        await supabase
          .from('companies')
          .update({
            upi_id: profile.upiId,
            upi_display_name: profile.displayName,
            qr_image_url: profile.qrImageUrl,
            payment_instructions: profile.paymentInstructions,
            business_payment_name: profile.businessPaymentName,
            updated_at: profile.updatedAt,
          })
          .eq('id', numericId);
      } catch (err) {
        console.warn('Supabase company payment profile update warning:', err.message);
      }
    }

    // Find all active unverified deals for this manufacturer to update snapshot and broadcast
    const affectedDeals = [];
    const participantUserIds = new Set();

    // 1. In-memory deals check
    for (const [dId, deal] of inMemoryDealsStore.entries()) {
      const isMfgDeal = Number(deal.seller_company || deal.seller_company_id) === numericId;
      if (isMfgDeal && deal.payment_status !== 'PAYMENT_VERIFIED') {
        const snap = {
          manufacturerName: profile.businessPaymentName || profile.displayName || 'Manufacturer Partner',
          upiId: profile.upiId || null,
          displayName: profile.displayName || null,
          qrImageUrl: profile.qrImageUrl || null,
          paymentInstructions: profile.paymentInstructions,
          snapshotCreatedAt: new Date().toISOString(),
          isConfigured: Boolean(profile.upiId || profile.qrImageUrl),
        };
        paymentSnapshotsStore.set(Number(dId), snap);
        affectedDeals.push({ id: Number(dId), buyerId: deal.buyer_id });
        if (deal.buyer_id) participantUserIds.add(deal.buyer_id);
      }
    }

    // 2. Database deals check
    if (supabase) {
      try {
        const { data: dbDeals } = await supabase
          .from('deals')
          .select('id, buyer_id, seller_company, payment_status')
          .eq('seller_company', numericId)
          .neq('payment_status', 'PAYMENT_VERIFIED');

        if (dbDeals && dbDeals.length > 0) {
          for (const d of dbDeals) {
            const snap = {
              manufacturerName: profile.businessPaymentName || profile.displayName || 'Manufacturer Partner',
              upiId: profile.upiId || null,
              displayName: profile.displayName || null,
              qrImageUrl: profile.qrImageUrl || null,
              paymentInstructions: profile.paymentInstructions,
              snapshotCreatedAt: new Date().toISOString(),
              isConfigured: Boolean(profile.upiId || profile.qrImageUrl),
            };
            paymentSnapshotsStore.set(Number(d.id), snap);
            if (!affectedDeals.some((ad) => Number(ad.id) === Number(d.id))) {
              affectedDeals.push({ id: Number(d.id), buyerId: d.buyer_id });
            }
            if (d.buyer_id) participantUserIds.add(d.buyer_id);
          }
        }
      } catch (err) {}
    }

    // 3. Update existing unbound/unverified snapshots
    for (const [dId, snap] of paymentSnapshotsStore.entries()) {
      if (affectedDeals.some((ad) => Number(ad.id) === Number(dId))) {
        continue;
      }
      const existingPayment = paymentsStore.get(Number(dId));
      if (existingPayment?.status !== 'PAYMENT_VERIFIED') {
        const updatedSnap = {
          ...snap,
          manufacturerName: profile.businessPaymentName || profile.displayName || snap.manufacturerName || 'Manufacturer Partner',
          upiId: profile.upiId !== undefined ? profile.upiId : snap.upiId,
          displayName: profile.displayName !== undefined ? profile.displayName : snap.displayName,
          qrImageUrl: profile.qrImageUrl !== undefined ? profile.qrImageUrl : snap.qrImageUrl,
          paymentInstructions: profile.paymentInstructions || snap.paymentInstructions,
          isConfigured: Boolean((profile.upiId !== undefined ? profile.upiId : snap.upiId) || (profile.qrImageUrl !== undefined ? profile.qrImageUrl : snap.qrImageUrl)),
          updatedAt: new Date().toISOString(),
        };
        paymentSnapshotsStore.set(Number(dId), updatedSnap);
        affectedDeals.push({ id: Number(dId) });
      }
    }

    saveJsonMap(SNAPSHOTS_FILE, paymentSnapshotsStore);

    // Emit real-time synchronization event via Socket.IO
    socketEvents.emitPaymentProfileUpdated(
      numericId,
      profile,
      affectedDeals,
      Array.from(participantUserIds)
    );

    return profile;
  }


  /**
   * Compatibility alias for payment intent
   */
  async createPaymentIntent(dealId, paymentMethod, user) {
    const res = await this.selectPaymentMethod(dealId, paymentMethod === 'PAY_ONLINE' ? 'DIRECT_UPI' : paymentMethod, user);
    return {
      dealId: res.dealId,
      amount: res.totalAmount,
      paymentMethod: paymentMethod,
      paymentStatus: 'PAYMENT_PENDING',
      settlementStatus: 'PROTECTED',
    };
  }

  /**
   * Authoritatively select payment method for a Deal:
   * Method 1: DIRECT_UPI
   * Method 2: PAY_AT_PICKUP
   */
  async selectPaymentMethod(dealId, paymentMethod, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal record not found');

    // Strict Authorization: Payer must be the authenticated Buyer or Admin
    const isBuyer = String(deal.buyer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';
    if (!isBuyer && !isAdmin) {
      throw new Error('Forbidden: Only the authenticated Buyer can choose the payment method for this deal.');
    }

    // Do not allow changing payment method if already verified
    const existingPayment = paymentsStore.get(deal.id);
    if (deal.payment_status === 'PAYMENT_VERIFIED' || existingPayment?.status === 'PAYMENT_VERIFIED') {
      throw new Error('Payment has already been verified for this deal. Method cannot be altered.');
    }

    const normalized = String(paymentMethod).toUpperCase();
    if (normalized !== 'DIRECT_UPI' && normalized !== 'UPI' && normalized !== 'PAY_AT_PICKUP' && normalized !== 'PAY_ON_PICKUP') {
      throw new Error('Invalid payment method. Only "DIRECT_UPI" and "PAY_AT_PICKUP" are supported.');
    }

    const finalMethod = (normalized === 'PAY_AT_PICKUP' || normalized === 'PAY_ON_PICKUP') ? 'PAY_AT_PICKUP' : 'DIRECT_UPI';
    const amount = parseFloat(deal.total_amount || deal.subtotal || 0);

    let paymentSnapshot = null;
    let initialStatus = 'PAYMENT_REQUIRED';

    if (finalMethod === 'DIRECT_UPI') {
      // Snapshot manufacturer's current payment profile into the Deal
      const mfgCompanyId = await this._resolveDealManufacturerCompanyId(deal);
      const mfgProfile = mfgCompanyId ? await this.getManufacturerProfile(mfgCompanyId) : null;

      paymentSnapshot = {
        manufacturerName: mfgProfile?.businessPaymentName || mfgProfile?.displayName || 'Manufacturer Partner',
        upiId: mfgProfile?.upiId || null,
        displayName: mfgProfile?.displayName || null,
        qrImageUrl: mfgProfile?.qrImageUrl || null,
        paymentInstructions: mfgProfile?.paymentInstructions || 'Pay only the exact amount shown inside the Deal.',
        snapshotCreatedAt: new Date().toISOString(),
        isConfigured: Boolean(mfgProfile?.upiId || mfgProfile?.qrImageUrl),
      };

      paymentSnapshotsStore.set(deal.id, paymentSnapshot);
      saveJsonMap(SNAPSHOTS_FILE, paymentSnapshotsStore);
      initialStatus = 'PAYMENT_REQUIRED';
    } else {
      // Pay at Pickup: No payment now
      initialStatus = 'PAYMENT_DUE_AT_PICKUP';
    }

    const paymentRecord = paymentsStore.get(deal.id) || {
      id: paymentsStore.size + 1,
      dealId: deal.id,
      buyerId: user.id,
      manufacturerId: deal.seller_company || deal.seller_id,
      amount,
      currency: 'INR',
      createdAt: new Date().toISOString(),
    };

    paymentRecord.paymentMethod = finalMethod;
    paymentRecord.status = initialStatus;
    paymentRecord.updatedAt = new Date().toISOString();
    paymentsStore.set(deal.id, paymentRecord);

    // Update deals table resiliently
    await this._updateDeal(deal.id, {
      payment_status: initialStatus,
      deal_status: initialStatus,
    });

    this.logPaymentActivity(deal.id, {
      actor: user,
      role: 'BUYER',
      event: `Payment method selected: ${finalMethod === 'DIRECT_UPI' ? 'UPI / QR Payment' : 'Pay at Pickup'}`,
    });

    // Real-Time Socket Emission
    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: initialStatus,
      payment_status: initialStatus,
      payment_method: finalMethod,
      amount,
      paymentSnapshot,
    });

    return {
      dealId: deal.id,
      paymentMethod: finalMethod,
      paymentStatus: initialStatus,
      totalAmount: amount,
      paymentSnapshot,
      message: finalMethod === 'DIRECT_UPI'
        ? 'UPI payment details generated from Manufacturer profile snapshot.'
        : 'Pay at Pickup selected. Payment will be due upon physical material loading.',
    };
  }

  /**
   * Buyer claims that direct payment was completed via UPI.
   * STRICT: Amount is authoritatively Deal.totalAmount (client cannot override).
   * STRICT: Status becomes PAYMENT_CLAIMED, NEVER PAYMENT_VERIFIED.
   */
  async claimPayment(dealId, payload, user) {
    if (!supabase) throw new Error('Database connection unavailable');

    const { reference, notes } = payload || {};
    if (!reference || String(reference).trim().length === 0) {
      throw new Error('UPI Transaction Reference / UTR number is required to claim payment.');
    }

    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal record not found');

    const isBuyer = String(deal.buyer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';
    if (!isBuyer && !isAdmin) {
      throw new Error('Forbidden: Only the authenticated Buyer can submit a payment claim for this deal.');
    }

    if (deal.payment_status === 'PAYMENT_VERIFIED') {
      throw new Error('Payment for this deal has already been verified.');
    }

    const amount = parseFloat(deal.total_amount || deal.subtotal || 0);
    const now = new Date().toISOString();

    const paymentRecord = paymentsStore.get(deal.id) || {
      id: paymentsStore.size + 1,
      dealId: deal.id,
      buyerId: user.id,
      manufacturerId: deal.seller_company || deal.seller_id,
      createdAt: now,
    };

    paymentRecord.paymentMethod = 'DIRECT_UPI';
    paymentRecord.amount = amount;
    paymentRecord.currency = 'INR';
    paymentRecord.reference = String(reference).trim();
    paymentRecord.claimedBy = user.id;
    paymentRecord.claimedAt = now;
    paymentRecord.notes = notes || null;
    paymentRecord.status = 'PAYMENT_CLAIMED';
    paymentRecord.updatedAt = now;

    paymentsStore.set(deal.id, paymentRecord);

    await this._updateDeal(deal.id, {
      payment_status: 'PAYMENT_CLAIMED',
      deal_status: 'PAYMENT_CLAIMED',
    });

    this.logPaymentActivity(deal.id, {
      actor: user,
      role: 'BUYER',
      event: `Buyer claimed payment (UTR: ${reference})`,
      details: { amount, reference },
    });

    // Notify Manufacturer
    try {
      const recipientId = deal.seller_id || deal.seller_company;
      if (recipientId) {
        await notificationService.createNotification({
          userId: recipientId,
          title: 'Buyer Claims Payment Submitted',
          description: `Buyer submitted payment claim of ₹${amount.toLocaleString('en-IN')} (UTR: ${reference}) for Deal #${deal.deal_number || deal.id}. Please confirm receipt.`,
          type: 'DEAL_PAYMENT',
          priority: 'High',
          entityId: deal.id,
          entityType: 'DEAL',
        });
      }
    } catch (nErr) {}

    // Emit Socket Event
    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: 'PAYMENT_CLAIMED',
      payment_status: 'PAYMENT_CLAIMED',
      reference,
      claimedAt: now,
      amount,
    });

    return {
      success: true,
      dealId: deal.id,
      status: 'PAYMENT_CLAIMED',
      paymentStatus: 'PAYMENT_CLAIMED',
      claimedAmount: amount,
      reference,
      claimedAt: now,
      message: 'Payment submitted for verification. Awaiting Manufacturer confirmation.',
    };
  }

  /**
   * Manufacturer confirms payment received.
   * STRICT: Buyer cannot confirm own payment.
   * STRICT: Amount MUST equal Deal.totalAmount.
   * STRICT: Prevents duplicate confirmations.
   */
  async confirmPaymentReceived(dealId, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal record not found');

    let userCompId = user.company_id || user.companyId;
    if (!userCompId && user.id && supabase) {
      try {
        const { data: u } = await supabase.from('users').select('company_id').eq('id', user.id).single();
        if (u?.company_id) userCompId = u.company_id;
      } catch (e) {}
    }

    const isSeller =
      (userCompId && String(deal.seller_company) === String(userCompId)) ||
      String(deal.seller_id) === String(user.id) ||
      String(deal.manufacturer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    // Strict Buyer Rejection: Buyer cannot confirm their own payment!
    if (!isSeller && !isAdmin) {
      throw new Error('Forbidden: Only the authorized Manufacturer or Administrator can confirm payment receipt.');
    }

    const currentMethod = deal.payment_method || paymentsStore.get(deal.id)?.paymentMethod || 'DIRECT_UPI';

    // If Pay at Pickup: Payment can only be confirmed after Material is Loaded!
    if (currentMethod === 'PAY_AT_PICKUP') {
      const canonicalStatus = String(deal.deal_status || '').toUpperCase();
      const shipmentStatus = String(deal.shipment_status || '').toUpperCase();
      const isLoaded = canonicalStatus === 'MATERIAL_LOADED' || shipmentStatus === 'MATERIAL LOADED';

      if (!isLoaded) {
        throw new Error('Pay at Pickup validation failed: Payment can only be collected and confirmed after material has been physically loaded onto the vehicle.');
      }
    }

    // Idempotency check: Don't duplicate confirmation
    const existing = paymentsStore.get(deal.id);
    if (deal.payment_status === 'PAYMENT_VERIFIED' && existing?.status === 'PAYMENT_VERIFIED') {
      return {
        success: true,
        alreadyVerified: true,
        dealId: deal.id,
        paymentStatus: 'PAYMENT_VERIFIED',
        amount: existing.amount,
        verifiedAt: existing.verifiedAt,
        message: 'Payment has already been confirmed as verified.',
      };
    }

    const authoritativeAmount = parseFloat(deal.total_amount || deal.subtotal || 0);
    const now = new Date().toISOString();

    const paymentRecord = existing || {
      id: paymentsStore.size + 1,
      dealId: deal.id,
      buyerId: deal.buyer_id,
      manufacturerId: user.id,
      createdAt: now,
    };

    paymentRecord.paymentMethod = currentMethod;
    paymentRecord.amount = authoritativeAmount;
    paymentRecord.currency = 'INR';
    paymentRecord.status = 'PAYMENT_VERIFIED';
    paymentRecord.verifiedBy = user.id;
    paymentRecord.verifiedAt = now;
    paymentRecord.updatedAt = now;

    paymentsStore.set(deal.id, paymentRecord);

    // Keep deal_status consistent: if Pay at Pickup and already MATERIAL_LOADED, remain MATERIAL_LOADED (ready for OTP)
    const targetDealStatus = currentMethod === 'PAY_AT_PICKUP' ? (deal.deal_status || 'MATERIAL_LOADED') : 'PAYMENT_VERIFIED';

    await this._updateDeal(deal.id, {
      payment_status: 'PAYMENT_VERIFIED',
      deal_status: targetDealStatus,
    });

    this.logPaymentActivity(deal.id, {
      actor: user,
      role: 'MANUFACTURER',
      event: `Payment verified: ₹${authoritativeAmount.toLocaleString('en-IN')} confirmed received`,
      details: { amount: authoritativeAmount, method: currentMethod },
    });

    // Notify Buyer
    try {
      if (deal.buyer_id) {
        await notificationService.createNotification({
          userId: deal.buyer_id,
          title: 'Payment Confirmed by Manufacturer',
          description: `Manufacturer confirmed receipt of ₹${authoritativeAmount.toLocaleString('en-IN')} for Deal #${deal.deal_number || deal.id}.`,
          type: 'DEAL_PAYMENT',
          priority: 'High',
          entityId: deal.id,
          entityType: 'DEAL',
        });
      }
    } catch (nErr) {}

    // Emit Real-Time Socket Event
    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: targetDealStatus,
      payment_status: 'PAYMENT_VERIFIED',
      verifiedAt: now,
      amount: authoritativeAmount,
    });

    return {
      success: true,
      dealId: deal.id,
      paymentStatus: 'PAYMENT_VERIFIED',
      amount: authoritativeAmount,
      verifiedBy: user.id,
      verifiedAt: now,
    };
  }

  async verifyPayment(dealId, user, payload = {}) {
    return this.confirmPaymentReceived(dealId, user);
  }

  /**
   * Manufacturer reports payment not received.
   */
  async rejectPayment(dealId, payload, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal record not found');

    const userCompId = await this._resolveCompanyId(user);
    const isSeller =
      (userCompId && Number(userCompId) === Number(deal.seller_company)) ||
      String(deal.seller_id) === String(user.id) ||
      String(deal.manufacturer_id) === String(user.id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isSeller && !isAdmin) {
      throw new Error('Forbidden: Only the Manufacturer or Administrator can reject a payment claim.');
    }

    const reason = payload?.reason || 'Payment was not received in bank/UPI account.';
    const now = new Date().toISOString();

    const paymentRecord = paymentsStore.get(deal.id) || {
      id: paymentsStore.size + 1,
      dealId: deal.id,
      buyerId: deal.buyer_id,
      manufacturerId: user.id,
      createdAt: now,
    };

    paymentRecord.status = 'PAYMENT_FAILED';
    paymentRecord.rejectionReason = reason;
    paymentRecord.updatedAt = now;
    paymentsStore.set(deal.id, paymentRecord);

    await this._updateDeal(deal.id, {
      payment_status: 'PAYMENT_FAILED',
      deal_status: 'PAYMENT_FAILED',
    });

    this.logPaymentActivity(deal.id, {
      actor: user,
      role: 'MANUFACTURER',
      event: `Payment rejected: ${reason}`,
      details: { reason },
    });

    // Notify Buyer
    try {
      if (deal.buyer_id) {
        await notificationService.createNotification({
          userId: deal.buyer_id,
          title: 'Payment Rejected by Manufacturer',
          description: `Manufacturer reported payment not received for Deal #${deal.deal_number || deal.id}: ${reason}`,
          type: 'DEAL_PAYMENT',
          priority: 'High',
          entityId: deal.id,
          entityType: 'DEAL',
        });
      }
    } catch (nErr) {}

    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: 'PAYMENT_FAILED',
      payment_status: 'PAYMENT_FAILED',
      rejectionReason: reason,
    });

    return {
      success: true,
      dealId: deal.id,
      paymentStatus: 'PAYMENT_FAILED',
      reason,
      message: 'Payment marked as not received. Buyer has been notified.',
    };
  }

  /**
   * Fetch authoritatively mapped Payment state and Snapshot for a Deal.
   */
  async getDealPayment(dealId, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal record not found');

    // IDOR Authorization Check
    if (user) {
      const isAdmin = user.role === 'Admin' || user.role === 'Administrator';
      const userCompId = await this._resolveCompanyId(user);
      const isBuyer =
        String(user.id) === String(deal.buyer_id) ||
        (userCompId && Number(userCompId) === Number(deal.buyer_company || deal.buyer_company_id));
      const isManufacturer =
        (deal.seller_id && String(user.id) === String(deal.seller_id)) ||
        (deal.manufacturer_id && String(user.id) === String(deal.manufacturer_id)) ||
        (userCompId && Number(userCompId) === Number(deal.seller_company || deal.seller_company_id));

      if (!isAdmin && !isBuyer && !isManufacturer) {
        const err = new Error('Unauthorized. You are not a participant in this deal.');
        err.status = 403;
        throw err;
      }
    }

    const payment = paymentsStore.get(deal.id) || null;
    let snapshot = paymentSnapshotsStore.get(deal.id) || null;

    const quantity = parseFloat(deal.quantity || 1);
    const unitPrice = parseFloat(deal.price || 0);
    const subtotal = parseFloat(deal.subtotal || (quantity * unitPrice));
    const gstTax = parseFloat(deal.gst_tax || (subtotal * 0.18));
    const totalAmount = parseFloat(deal.total_amount || (subtotal + gstTax));

    const mfgCompId = await this._resolveDealManufacturerCompanyId(deal);
    const mfgProfile = mfgCompId ? await this.getManufacturerProfile(mfgCompId) : null;
    const isPaymentVerified = payment?.status === 'PAYMENT_VERIFIED' || deal.payment_status === 'PAYMENT_VERIFIED';

    // Only update snapshot if manufacturer profile exists and actually differs from current snapshot
    if (mfgProfile) {
      const newUpi = mfgProfile.upiId || null;
      let newQr = mfgProfile.qrImageUrl || null;

      // If no custom QR graphic was uploaded but a valid UPI ID exists, dynamically generate an authentic UPI QR code
      if (!newQr && newUpi) {
        try {
          const QRCode = require('qrcode');
          const amt = totalAmount.toFixed(2);
          const name = encodeURIComponent(mfgProfile.businessPaymentName || mfgProfile.displayName || 'Manufacturer');
          const upiString = `upi://pay?pa=${encodeURIComponent(newUpi)}&pn=${name}&am=${amt}&cu=INR&tn=${encodeURIComponent(deal.deal_number || 'DEAL')}`;
          newQr = await QRCode.toDataURL(upiString, { width: 320, margin: 2 });
        } catch (qrGenErr) {
          console.warn('Dynamic UPI QR generation notice:', qrGenErr.message);
        }
      }

      const newConfigured = Boolean(newUpi || newQr);
      const isDifferent = !snapshot ||
        snapshot.upiId !== newUpi ||
        snapshot.qrImageUrl !== newQr ||
        snapshot.isConfigured !== newConfigured ||
        Boolean(mfgProfile.businessPaymentName && snapshot.manufacturerName !== mfgProfile.businessPaymentName);

      if (!isPaymentVerified && isDifferent) {
        snapshot = {
          manufacturerName: mfgProfile.businessPaymentName || mfgProfile.displayName || 'Manufacturer Partner',
          upiId: newUpi,
          displayName: mfgProfile.displayName || null,
          qrImageUrl: newQr,
          paymentInstructions: mfgProfile.paymentInstructions || 'Pay only the exact amount shown inside the Deal.',
          snapshotCreatedAt: snapshot?.snapshotCreatedAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isConfigured: newConfigured,
        };
        paymentSnapshotsStore.set(deal.id, snapshot);
        saveJsonMap(SNAPSHOTS_FILE, paymentSnapshotsStore);
      }
    }

    const currentStatus = payment?.status || deal.payment_status || 'PENDING';
    const currentMethod = payment?.paymentMethod || deal.payment_method || 'DIRECT_UPI';

    const activity = this.getPaymentActivity(deal.id);

    return {
      dealId: deal.id,
      dealNumber: deal.deal_number || `DEAL-${deal.id}`,
      quantity,
      quantityUnit: 'TON',
      unitPrice,
      subtotal,
      gstTax,
      totalAmount,
      amount: totalAmount,
      currency: 'INR',
      dealStatus: deal.deal_status || 'ACCEPTED',
      paymentMethod: currentMethod,
      paymentStatus: currentStatus,
      paymentSnapshot: snapshot,
      reference: payment?.reference || null,
      claimedAt: payment?.claimedAt || null,
      verifiedBy: payment?.verifiedBy || null,
      verifiedAt: payment?.verifiedAt || null,
      isVerified: currentStatus === 'PAYMENT_VERIFIED',
      pickupStatus: deal.shipment_status || 'NOT_SCHEDULED',
      settlementStatus: payment?.status === 'PAYMENT_DISPUTED' || deal.deal_status === 'DISPUTED' ? 'DISPUTED' : (deal.deal_status === 'COMPLETED' ? 'ELIGIBLE' : 'PROTECTED'),
      activity,
    };
  }

  /**
   * Create Dispute for Deal
   */
  async createDispute(dealId, disputeData, user) {
    const deal = await this._getDeal(dealId);
    if (!deal) throw new Error('Deal not found');

    const isBuyer = String(deal.buyer_id) === String(user.id);
    const isSeller = String(deal.seller_company) === String(user.company_id);
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    if (!isBuyer && !isSeller && !isAdmin) {
      throw new Error('Unauthorized: You can only dispute a deal you are a participant in.');
    }

    const disputeNumber = `DISP-${Date.now()}-${deal.id}`;
    const disputeRole = isBuyer ? 'BUYER' : 'MANUFACTURER';

    const disputeRecord = {
      id: disputesStore.size + 1,
      disputeNumber,
      dispute_number: disputeNumber,
      dealId: deal.id,
      raisedByUserId: user.id,
      disputeRole,
      reason: disputeData.reason,
      description: disputeData.description,
      evidenceUrls: disputeData.evidenceUrls || [],
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    disputesStore.set(deal.id, disputeRecord);

    const payment = paymentsStore.get(deal.id);
    if (payment) {
      payment.status = 'PAYMENT_DISPUTED';
    }

    await this._updateDeal(deal.id, {
      deal_status: 'DISPUTED',
      payment_status: 'PAYMENT_DISPUTED',
    });

    this.logPaymentActivity(deal.id, {
      actor: user,
      role: disputeRole,
      event: `Payment disputed: ${disputeData.reason}`,
      details: disputeData,
    });

    socketEvents.emitDealStatusChanged(deal.id, {
      deal_status: 'DISPUTED',
      payment_status: 'PAYMENT_DISPUTED',
      disputeNumber,
    });

    try {
      await auditService.log({
        userId: user.id,
        action: `PAYMENT_DISPUTED: Deal #${deal.id} disputed by ${disputeRole} (${disputeData.reason})`,
        ipAddress: '127.0.0.1',
        userAgent: 'DisputeSystem',
      });
    } catch (e) {}

    return disputeRecord;
  }

  async getDisputes(user) {
    const list = Array.from(disputesStore.values());
    const rawRole = (user?.role?.name || user?.role || '').toString().toLowerCase();

    const filtered = list.filter((d) => {
      if (rawRole === 'admin' || rawRole === 'administrator') return true;
      if (rawRole === 'buyer') return String(d.raisedByUserId) === String(user.id);
      return true;
    });

    return filtered.map((d) => ({
      id: d.id,
      disputeNumber: d.disputeNumber,
      dealId: d.dealId,
      dealNumber: `DEAL-${d.dealId}`,
      raisedBy: d.disputeRole === 'BUYER' ? 'Buyer Organization' : 'Manufacturer',
      disputeRole: d.disputeRole,
      reason: d.reason,
      description: d.description,
      status: d.status,
      createdAt: d.createdAt,
    }));
  }

  async getOverview(user) {
    if (!supabase) {
      return {
        role: user.role,
        totalPaid: 0,
        paymentsPending: 0,
        payAtPickup: 0,
        totalSales: 0,
        paymentsReceived: 0,
        transactionsCount: 0,
      };
    }

    const rawRole = (user?.role?.name || user?.role || '').toString().toLowerCase();
    const isBuyer = rawRole === 'buyer';

    let query = supabase.from('deals').select('*');

    if (isBuyer) {
      query = query.eq('buyer_id', user.id);
    } else if (rawRole !== 'admin' && rawRole !== 'administrator') {
      if (user.company_id) {
        query = query.or(`seller_company.eq.${user.company_id},seller_id.eq.${user.id}`);
      } else {
        query = query.eq('seller_id', user.id);
      }
    }

    const { data: deals, error } = await query;
    if (error || !deals) {
      return {
        role: user.role,
        totalPaid: 0,
        paymentsPending: 0,
        payAtPickup: 0,
        totalSales: 0,
        paymentsReceived: 0,
        transactionsCount: 0,
      };
    }

    let totalPaid = 0;
    let paymentsPending = 0;
    let payAtPickup = 0;
    let totalSales = 0;
    let paymentsReceived = 0;

    deals.forEach((d) => {
      const amt = parseFloat(d.total_amount || d.subtotal || 0);
      const rawStatus = (d.payment_status || 'PENDING').toUpperCase().replace(/\s+/g, '_');

      if (isBuyer) {
        if (rawStatus === 'PAYMENT_VERIFIED' || rawStatus === 'PAID') {
          totalPaid += amt;
        } else if (rawStatus === 'PAYMENT_DUE_AT_PICKUP' || rawStatus === 'PAY_AT_PICKUP') {
          payAtPickup += amt;
        } else if (rawStatus === 'PAYMENT_CLAIMED' || rawStatus === 'PAYMENT_REQUIRED' || rawStatus === 'PENDING') {
          paymentsPending += amt;
        }
      } else {
        if (rawStatus === 'PAYMENT_VERIFIED' || rawStatus === 'PAID') {
          totalSales += amt;
          paymentsReceived += amt;
        } else if (rawStatus === 'PAYMENT_DUE_AT_PICKUP' || rawStatus === 'PAY_AT_PICKUP') {
          payAtPickup += amt;
        } else if (rawStatus === 'PAYMENT_CLAIMED' || rawStatus === 'PAYMENT_REQUIRED' || rawStatus === 'PENDING') {
          paymentsPending += amt;
        }
      }
    });

    return {
      role: user.role,
      totalPaid,
      paymentsPending,
      payAtPickup,
      totalSales,
      paymentsReceived,
      transactionsCount: deals.length,
    };
  }

  async getTransactions(user) {
    if (!supabase) return [];

    const rawRole = (user?.role?.name || user?.role || '').toString().toLowerCase();
    const isBuyer = rawRole === 'buyer';

    let query = supabase.from('deals').select('*').order('created_at', { ascending: false });

    if (isBuyer) {
      query = query.eq('buyer_id', user.id);
    } else if (rawRole !== 'admin' && rawRole !== 'administrator') {
      if (user.company_id) {
        query = query.or(`seller_company.eq.${user.company_id},seller_id.eq.${user.id}`);
      } else {
        query = query.eq('seller_id', user.id);
      }
    }

    const { data: deals, error } = await query;
    if (error || !deals) return [];

    return deals.map((d) => {
      const memPayment = paymentsStore.get(d.id);
      const paymentStatus = memPayment?.status || d.payment_status || 'PENDING';
      const paymentMethod = memPayment?.paymentMethod || d.payment_method || 'DIRECT_UPI';

      return {
        id: d.id,
        dealId: d.id,
        dealNumber: d.deal_number || `DEAL-${d.id}`,
        amount: parseFloat(d.total_amount || d.subtotal || 0),
        currency: 'INR',
        paymentMethod,
        paymentStatus,
        dealStatus: d.deal_status || 'ACCEPTED',
        reference: memPayment?.reference || null,
        date: memPayment?.verifiedAt || memPayment?.claimedAt || d.created_at,
        createdAt: d.created_at,
      };
    });
  }

  async getSettlements(user) {
    const txns = await this.getTransactions(user);
    return txns.map((t) => ({
      id: t.id,
      dealId: t.dealId,
      dealNumber: t.dealNumber,
      amount: t.amount,
      paymentStatus: t.paymentStatus,
      settlementStatus: t.paymentStatus === 'PAYMENT_VERIFIED' ? 'SETTLED_DIRECT' : 'PENDING',
      settlementDate: t.date,
    }));
  }
}

module.exports = new PaymentService();
