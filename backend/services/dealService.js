const { supabase } = require('../config/postgres');
const notificationService = require('./notificationService');
const {
  emitDealCreated,
  emitDealStatusUpdate,
  emitRequestStatusUpdate,
  emitDealStatusChanged,
  emitEsgMetricUpdated,
} = require('../socket/socketEvents');

// Canonical State Machine Status Definitions
const STATUS_ENUM = {
  ACCEPTED: 'ACCEPTED',
  DEAL_CONFIRMED: 'DEAL_CONFIRMED',
  LOGISTICS_PENDING: 'LOGISTICS_PENDING',
  PICKUP_SCHEDULED: 'PICKUP_SCHEDULED',
  MATERIAL_COLLECTED: 'MATERIAL_COLLECTED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

// Allowed State Transitions
const ALLOWED_TRANSITIONS = {
  'ACCEPTED': ['DEAL_CONFIRMED', 'CANCELLED'],
  'DEAL_CONFIRMED': ['LOGISTICS_PENDING', 'PICKUP_SCHEDULED', 'CANCELLED'],
  'LOGISTICS_PENDING': ['PICKUP_SCHEDULED', 'CANCELLED'],
  'PICKUP_SCHEDULED': ['MATERIAL_COLLECTED', 'CANCELLED'],
  'MATERIAL_COLLECTED': ['COMPLETED', 'CANCELLED'],
  'COMPLETED': [],
  'CANCELLED': [],
};

class DealService {
  normalizeStatus(st) {
    if (!st) return STATUS_ENUM.ACCEPTED;
    const s = String(st).trim().toUpperCase().replace(/\s+/g, '_');
    if (s === 'ACCEPTED' || s === 'ACTIVE') return STATUS_ENUM.ACCEPTED;
    if (s === 'DEAL_CONFIRMED' || s === 'CONFIRMED') return STATUS_ENUM.DEAL_CONFIRMED;
    if (s === 'LOGISTICS_PENDING') return STATUS_ENUM.LOGISTICS_PENDING;
    if (s === 'PICKUP_SCHEDULED' || s === 'READY_FOR_PICKUP') return STATUS_ENUM.PICKUP_SCHEDULED;
    if (s === 'MATERIAL_COLLECTED' || s === 'PICKED_UP' || s === 'IN_TRANSIT') return STATUS_ENUM.MATERIAL_COLLECTED;
    if (s === 'COMPLETED' || s === 'DELIVERED') return STATUS_ENUM.COMPLETED;
    if (s === 'CANCELLED' || s === 'REJECTED') return STATUS_ENUM.CANCELLED;
    return s;
  }

  formatDisplayStatus(canonicalStatus) {
    switch (canonicalStatus) {
      case STATUS_ENUM.ACCEPTED:
        return 'Accepted';
      case STATUS_ENUM.DEAL_CONFIRMED:
        return 'Deal Confirmed';
      case STATUS_ENUM.LOGISTICS_PENDING:
        return 'Logistics Pending';
      case STATUS_ENUM.PICKUP_SCHEDULED:
        return 'Pickup Scheduled';
      case STATUS_ENUM.MATERIAL_COLLECTED:
        return 'Material Collected';
      case STATUS_ENUM.COMPLETED:
        return 'Completed';
      case STATUS_ENUM.CANCELLED:
        return 'Cancelled';
      default:
        return canonicalStatus;
    }
  }

  parseLogisticsDetails(responseMessage, preferredDate, defaultLocation) {
    let vehicleType = '';
    let vehicleNumber = '';
    let driverName = '';
    let driverContact = '';
    let pickupTime = '';
    let pickupLocation = defaultLocation || null;
    let pickupDate = preferredDate || '';

    if (responseMessage) {
      const parts = responseMessage.split('|').map((p) => p.trim());
      for (const part of parts) {
        if (part.startsWith('Vehicle:')) vehicleType = part.replace('Vehicle:', '').trim();
        else if (part.startsWith('Plate:') || part.startsWith('Vehicle Number:')) vehicleNumber = part.replace(/^(Plate|Vehicle Number):/, '').trim();
        else if (part.startsWith('Driver:') || part.startsWith('Contact Name:') || part.startsWith('Driver/Contact Name:')) driverName = part.replace(/^(Driver|Contact Name|Driver\/Contact Name):/, '').trim();
        else if (part.startsWith('Contact:') || part.startsWith('Contact Number:') || part.startsWith('Phone:')) driverContact = part.replace(/^(Contact|Contact Number|Phone):/, '').trim();
        else if (part.startsWith('Time:')) pickupTime = part.replace('Time:', '').trim();
        else if (part.startsWith('Location:')) pickupLocation = part.replace('Location:', '').trim();
        else if (part.startsWith('Date:')) pickupDate = part.replace('Date:', '').trim();
        else if (!vehicleNumber && part.includes('Transport: Buyer Arranged (')) {
          const match = part.match(/\((.*?)\)/);
          if (match) {
            const inner = match[1];
            const words = inner.split(' ');
            const lastWord = words[words.length - 1];
            if (lastWord && lastWord.includes('-')) {
              vehicleNumber = lastWord.replace(/[()]/g, '');
              vehicleType = words.slice(0, -1).join(' ') || 'Buyer Transport';
            } else {
              vehicleType = inner;
            }
          }
        }
      }
    }

    return {
      vehicleType: vehicleType || '',
      vehicleNumber: vehicleNumber || '',
      driverName: driverName || '',
      contactName: driverName || '',
      driverContact: driverContact || '',
      contactNumber: driverContact || '',
      pickupDate: pickupDate || '',
      pickupTime: pickupTime || '',
      pickupLocation: pickupLocation || defaultLocation || 'Hyderabad, Telangana',
      transportation: 'Buyer Arranged',
      isScheduled: Boolean(vehicleNumber && pickupDate),
    };
  }

  async createDeal(data) {
    const {
      buyerRequestId,
      materialId,
      buyerCompanyId,
      sellerCompanyId,
      quantity,
      price,
      buyerId,
      manufacturerId,
      pickupLocation,
      deliveryTimeline,
      notes,
    } = data;

    // Idempotency: Return existing deal if already created for this request
    if (supabase && buyerRequestId) {
      const { data: existingDeals } = await supabase
        .from('deals')
        .select('*')
        .eq('buyer_request_id', buyerRequestId);

      if (existingDeals && existingDeals.length > 0) {
        return await this.getDealById(existingDeals[0].id);
      }
    }

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      throw new Error('Invalid deal quantity: must be a positive number greater than 0.');
    }
    const prc = parseFloat(price);
    if (isNaN(prc) || prc < 0) {
      throw new Error('Invalid deal price: must be a non-negative number.');
    }

    if (materialId && supabase) {
      const { data: mat } = await supabase.from('materials').select('id, quantity, availability, status').eq('id', materialId).single();
      if (mat && mat.quantity !== null && parseFloat(mat.quantity) < qty) {
        throw new Error(`Insufficient inventory: Requested ${qty} Tons, but only ${mat.quantity} Tons are available in listing inventory.`);
      }
    }

    const subtotal = Math.round(qty * prc * 100) / 100;
    const gstTax = Math.round(subtotal * 0.18 * 100) / 100;
    const totalAmount = Math.round((subtotal + gstTax) * 100) / 100;
    const carbonSaved = (qty * 1.8).toFixed(2);
    const dealNumber = `DEAL-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    if (supabase) {
      try {
        const { data: inserted, error } = await supabase
          .from('deals')
          .insert({
            deal_number: dealNumber,
            buyer_id: buyerId || null,
            buyer_company: buyerCompanyId || null,
            seller_company: sellerCompanyId || null,
            material_id: materialId || null,
            buyer_request_id: buyerRequestId || null,
            quantity: qty,
            price: prc,
            subtotal,
            gst_tax: gstTax,
            total_amount: totalAmount,
            deal_status: 'Deal Confirmed',
            shipment_status: 'Awaiting Pickup',
            payment_status: 'Pending',
            carbon_saved: parseFloat(carbonSaved),
          })
          .select('*')
          .single();

        if (error) {
          console.warn('⚠️ Supabase Deal Insert Error:', error.message);
          throw error;
        }

        const fullDeal = await this.getDealById(inserted.id);

        // Real-Time Notification & Socket Emission
        if (buyerId) {
          try {
            await notificationService.createNotification({
              userId: buyerId,
              title: 'Manufacturer accepted your material request.',
              description: `Deal #${fullDeal.deal_id} has been created for ${fullDeal.material_name}.`,
              type: 'DEAL_CREATED',
              priority: 'High',
            });
            emitDealCreated(buyerId, fullDeal);
          } catch (nErr) {
            console.warn('⚠️ Notification creation notice:', nErr.message);
          }
        }

        if (manufacturerId && String(manufacturerId) !== String(buyerId)) {
          try {
            emitDealCreated(manufacturerId, fullDeal);
          } catch (mErr) {}
        }

        return fullDeal;
      } catch (err) {
        console.error('❌ Deal creation database error:', err.message);
        throw new Error(err.message || 'Failed to create deal in database.');
      }
    }

    throw new Error('Database disconnected. Failed to create deal.');
  }

  async createDealFromRequest(buyerRequest) {
    let matObj = null;
    let sellerCompId = buyerRequest.seller_company_id;
    let mfgUserId = buyerRequest.manufacturer_id;
    let buyerCompId = buyerRequest.buyer_company_id;

    if (supabase) {
      if (buyerRequest.material_id) {
        const { data: mat } = await supabase
          .from('materials')
          .select('id, title, company_id, quantity, unit, price, city')
          .eq('id', buyerRequest.material_id)
          .single();
        matObj = mat;
        if (mat?.company_id) sellerCompId = mat.company_id;
      }

      if (!buyerCompId && buyerRequest.buyer_id) {
        const { data: bUser } = await supabase
          .from('users')
          .select('company_id')
          .eq('id', buyerRequest.buyer_id)
          .single();
        if (bUser?.company_id) buyerCompId = bUser.company_id;
      }

      if (!sellerCompId && mfgUserId) {
        const { data: mUser } = await supabase
          .from('users')
          .select('company_id')
          .eq('id', mfgUserId)
          .single();
        if (mUser?.company_id) sellerCompId = mUser.company_id;
      }
    }

    let agreedPrice = null;
    if (buyerRequest.counter_price !== null && buyerRequest.counter_price !== undefined && !isNaN(Number(buyerRequest.counter_price))) {
      agreedPrice = Number(buyerRequest.counter_price);
    } else if (buyerRequest.offer_price !== null && buyerRequest.offer_price !== undefined && !isNaN(Number(buyerRequest.offer_price))) {
      agreedPrice = Number(buyerRequest.offer_price);
    } else if (matObj?.price !== null && matObj?.price !== undefined && !isNaN(Number(matObj.price))) {
      agreedPrice = Number(matObj.price);
    } else {
      throw new Error('Authoritative price is missing for this transaction.');
    }

    // STRICT: Never fall back to listing inventory (matObj.quantity)
    const finalQuantity = Number(
      (buyerRequest.counter_quantity !== null && buyerRequest.counter_quantity !== undefined)
        ? buyerRequest.counter_quantity
        : (buyerRequest.requested_quantity !== null && buyerRequest.requested_quantity !== undefined)
        ? buyerRequest.requested_quantity
        : null
    );
    if (isNaN(finalQuantity) || !finalQuantity || finalQuantity <= 0) {
      throw new Error('Invalid quantity for deal creation: agreed quantity must be specified.');
    }

    const pickupLoc = matObj?.city || buyerRequest.preferred_location || null;

    return this.createDeal({
      buyerRequestId: buyerRequest.id,
      materialId: buyerRequest.material_id,
      buyerCompanyId: buyerCompId || null,
      sellerCompanyId: sellerCompId || null,
      quantity: finalQuantity,
      price: agreedPrice,
      buyerId: buyerRequest.buyer_id,
      manufacturerId: mfgUserId,
      pickupLocation: pickupLoc,
      deliveryTimeline: buyerRequest.preferred_pickup_date,
      notes: buyerRequest.message || buyerRequest.response_message,
    });
  }

  async getAllDeals() {
    if (!supabase) return [];

    try {
      const { data: rawDeals, error } = await supabase
        .from('deals')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return await this._enrichDealsList(rawDeals || []);
    } catch (err) {
      console.warn('⚠️ getAllDeals exception:', err.message);
      return [];
    }
  }

  async getUserDeals(user) {
    if (!supabase) return [];

    try {
      let companyId = user.company_id || user.companyId;
      if (!companyId && user.id) {
        const { data: u } = await supabase.from('users').select('company_id').eq('id', user.id).single();
        if (u?.company_id) companyId = u.company_id;
      }

      const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

      let query = supabase.from('deals').select('*').order('created_at', { ascending: false });

      if (!isAdmin) {
        const conditions = [`buyer_id.eq.${user.id}`];
        if (companyId) {
          conditions.push(`buyer_company.eq.${companyId}`);
          conditions.push(`seller_company.eq.${companyId}`);
        }
        // Also check if user is the manufacturer of any deal's material or request
        query = query.or(conditions.join(','));
      }

      const { data: rawDeals, error } = await query;
      if (error) throw error;

      return await this._enrichDealsList(rawDeals || []);
    } catch (err) {
      console.warn('⚠️ getUserDeals exception:', err.message);
      return [];
    }
  }

  async _enrichDealsList(rawDeals) {
    if (!rawDeals || rawDeals.length === 0) return [];

    const { data: companies } = await supabase.from('companies').select('id, company_name, city, state, address');
    const { data: materials } = await supabase.from('materials').select('*');
    const { data: users } = await supabase.from('users').select('id, full_name, email, phone, company_id');
    const { data: requests } = await supabase.from('buyer_requests').select('id, title, preferred_pickup_date, message, response_message, status');

    const compMap = new Map((companies || []).map((c) => [c.id, c]));
    const matMap = new Map((materials || []).map((m) => [m.id, m]));
    const userMap = new Map((users || []).map((u) => [u.id, u]));
    const reqMap = new Map((requests || []).map((r) => [r.id, r]));

    const geoCache = new Map();
    const resolveGeoAddress = async (lat, lng, fallback) => {
      if (!lat || !lng) return fallback;
      const key = `${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
      if (geoCache.has(key)) return geoCache.get(key);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, {
          headers: { 'User-Agent': 'EcoExchange-B2B/1.0' },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          const data = await res.json();
          if (data && data.display_name) {
            geoCache.set(key, data.display_name);
            return data.display_name;
          }
        }
      } catch (e) {}
      return fallback;
    };

    return await Promise.all(
      rawDeals.map(async (d) => {
        const mat = matMap.get(d.material_id);
        const buyerComp = compMap.get(d.buyer_company);
        const sellerComp = compMap.get(d.seller_company);
        const buyerUser = userMap.get(d.buyer_id);
        const req = reqMap.get(d.buyer_request_id);

        // Find manufacturer user
        const mfgUser = Array.from(userMap.values()).find((u) => u && u.company_id && d.seller_company && Number(u.company_id) === Number(d.seller_company));

        const canonicalStatus = this.normalizeStatus(d.deal_status);
        const displayStatus = this.formatDisplayStatus(canonicalStatus);

        let exactPickupLocation =
          sellerComp?.address ||
          [mat?.city || sellerComp?.city, sellerComp?.state].filter(Boolean).join(', ') ||
          null;

        if (mat?.latitude && mat?.longitude) {
          exactPickupLocation = await resolveGeoAddress(mat.latitude, mat.longitude, exactPickupLocation);
        }

        let exactDeliveryLocation =
          d.destination ||
          d.destination_address ||
          d.delivery_location ||
          req?.preferred_location ||
          req?.city ||
          buyerComp?.address ||
          (buyerComp?.city ? [buyerComp.city, buyerComp.state].filter(Boolean).join(', ') : null) ||
          null;

        let buyerCoords = null;
        if (buyerComp?.latitude && buyerComp?.longitude) {
          buyerCoords = { lat: Number(buyerComp.latitude), lng: Number(buyerComp.longitude) };
          if (!exactDeliveryLocation || exactDeliveryLocation === 'Main Industrial Zone') {
            exactDeliveryLocation = await resolveGeoAddress(buyerComp.latitude, buyerComp.longitude, exactDeliveryLocation);
          }
        }

        const logistics = this.parseLogisticsDetails(req?.response_message, req?.preferred_pickup_date, exactPickupLocation);

        return {
          id: d.id,
          deal_id: d.deal_number || `DEAL-2026-${d.id}`,
          deal_number: d.deal_number || `DEAL-2026-${d.id}`,
          buyer_id: d.buyer_id,
          manufacturer_id: d.manufacturer_id || d.seller_id || mfgUser?.id || null,
          buyer_company_id: d.buyer_company,
          seller_company_id: d.seller_company,
          buyer_company: buyerComp?.company_name || (buyerUser?.full_name ? `${buyerUser.full_name}'s Organization` : 'Buyer Organization'),
          buyer_company_name: buyerComp?.company_name || (buyerUser?.full_name ? `${buyerUser.full_name}'s Organization` : 'Buyer Organization'),
          buyer_name: buyerUser?.full_name || buyerUser?.email || 'Authorized Buyer',
          buyer_email: buyerUser?.email,
          buyer_phone: buyerUser?.phone || null,
          manufacturer_company: sellerComp?.company_name || (mfgUser?.full_name ? `${mfgUser.full_name}'s Organization` : 'Manufacturer Organization'),
          seller_company_name: sellerComp?.company_name || (mfgUser?.full_name ? `${mfgUser.full_name}'s Organization` : 'Manufacturer Organization'),
          manufacturer_name: mfgUser?.full_name || mfgUser?.email || 'Authorized Manufacturer',
          material_id: d.material_id,
          material_name: mat?.title || req?.title || 'Steel Scrap',
          material_title: mat?.title || req?.title || 'Steel Scrap',
          material_category: mat?.category || 'General',
          quality_grade: mat?.quality_grade || 'Grade A',
          quantity: d.quantity,
          unit: mat?.unit || 'Tons',
          quantity_unit: mat?.unit || 'Tons',
          quantityUnit: (mat?.unit || 'TON').toUpperCase(),
          agreed_price: d.price,
          unit_price: d.price,
          unitPrice: d.price,
          price: d.price,
          currency: 'INR',
          price_basis: `PER_${(mat?.unit || 'TON').toUpperCase()}`,
          priceBasis: `PER_${(mat?.unit || 'TON').toUpperCase()}`,
          subtotal: d.subtotal || Math.round(d.quantity * d.price * 100) / 100,
          gst_tax: d.gst_tax || Math.round((d.subtotal || (d.quantity * d.price)) * 0.18 * 100) / 100,
          total_amount: d.total_amount || Math.round(((d.subtotal || (d.quantity * d.price)) + (d.gst_tax || ((d.quantity * d.price) * 0.18))) * 100) / 100,
          totalAmount: d.total_amount || Math.round(((d.subtotal || (d.quantity * d.price)) + (d.gst_tax || ((d.quantity * d.price) * 0.18))) * 100) / 100,
          location: exactPickupLocation,
          pickup_location: exactPickupLocation,
          pickup_address: exactPickupLocation,
          origin_location: exactPickupLocation,
          origin_address: exactPickupLocation,
          location_address: exactPickupLocation,
          destination: exactDeliveryLocation,
          destination_address: exactDeliveryLocation,
          destination_location: exactDeliveryLocation,
          delivery_location: exactDeliveryLocation,
          latitude: mat?.latitude || sellerComp?.latitude || null,
          longitude: mat?.longitude || sellerComp?.longitude || null,
          buyer_latitude: buyerCoords?.lat || null,
          buyer_longitude: buyerCoords?.lng || null,
          status: canonicalStatus,
          deal_status: displayStatus,
          canonical_status: canonicalStatus,


        shipment_status: d.shipment_status || (canonicalStatus === STATUS_ENUM.PICKUP_SCHEDULED ? 'Pickup Scheduled' : canonicalStatus === STATUS_ENUM.MATERIAL_COLLECTED ? 'Material Collected' : canonicalStatus === STATUS_ENUM.COMPLETED ? 'Delivered' : 'Awaiting Pickup'),
        payment_status: d.payment_status || 'Pending',
        payment_method: (() => {
          try {
            const pService = require('./paymentService');
            const m = pService.getPaymentMethod(d.id);
            if (m) return m;
          } catch (e) {}
          if ((d.payment_status || '').toUpperCase().includes('PICKUP')) return 'PAY_AT_PICKUP';
          return d.payment_method || null;
        })(),
        carbon_saved: d.carbon_saved || (d.quantity * 1.8),
        created_at: d.created_at,
        created_date: d.created_at,
        completed_at: d.completed_at,
        expected_completion_date: req?.preferred_pickup_date || (logistics.pickupDate ? logistics.pickupDate : 'Awaiting Pickup Schedule'),
        documents: [
          {
            name: `Purchase_Order_${d.deal_number || d.id}.pdf`,
            type: 'PO',
            uploaded_at: d.created_at,
          },
          {
            name: `Tax_Invoice_${d.deal_number || d.id}.pdf`,
            type: 'INVOICE',
            uploaded_at: d.created_at,
          },
        ],
        logistics_info: logistics.isScheduled
          ? `Pickup Scheduled | ${logistics.vehicleType} (${logistics.vehicleNumber}) | Driver: ${logistics.driverName} (${logistics.driverContact}) | Date: ${logistics.pickupDate} ${logistics.pickupTime}`
          : 'Logistics: Pending (Buyer Arranged Transport)',
        logistics: logistics,
        vehicle_details: logistics,
        source_request_id: d.buyer_request_id,
        buyer_request_id: d.buyer_request_id,
      };
    }));
  }


  async getDealById(id, user = null) {
    if (!supabase) throw new Error('Database disconnected.');

    let query = supabase.from('deals').select('*');
    if (!isNaN(Number(id))) {
      query = query.eq('id', Number(id));
    } else {
      query = query.eq('deal_number', String(id));
    }

    const { data: deals, error } = await query;
    if (error || !deals || deals.length === 0) {
      try {
        const paymentService = require('./paymentService');
        const memDeal = await paymentService._getDeal(id);
        if (memDeal) {
          const [enriched] = await this._enrichDealsList([memDeal]);
          if (enriched) return enriched;
        }
      } catch (e) {}

      const err = new Error('Deal not found');
      err.status = 404;
      throw err;
    }

    const [enriched] = await this._enrichDealsList(deals);

    // Strict Security / RBAC Check
    if (user) {
      const isAdmin = user.role === 'Admin' || user.role === 'Administrator';
      const userCompId = user.company_id || user.companyId;

      const isBuyer =
        String(user.id) === String(enriched.buyer_id) ||
        (userCompId && Number(userCompId) === Number(enriched.buyer_company_id));

      const isManufacturer =
        (enriched.manufacturer_id && String(user.id) === String(enriched.manufacturer_id)) ||
        (userCompId && Number(userCompId) === Number(enriched.seller_company_id));

      if (!isAdmin && !isBuyer && !isManufacturer) {
        const err = new Error('Forbidden: You do not have permission to view or manage this deal.');
        err.status = 403;
        throw err;
      }
    }

    return enriched;
  }

  // SPRINT 5: Buyer Schedules Pickup with Vehicle Details
  async schedulePickup(dealId, payload, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const deal = await this.getDealById(dealId, user);
    const userCompId = user.company_id || user.companyId;
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    const isBuyer =
      String(user.id) === String(deal.buyer_id) ||
      (userCompId && Number(userCompId) === Number(deal.buyer_company_id));

    if (!isBuyer && !isAdmin) {
      const err = new Error('Unauthorized. Only the buyer can provide vehicle details and schedule pickup.');
      err.status = 403;
      throw err;
    }

    const currentCanonical = this.normalizeStatus(deal.status);
    if (currentCanonical === STATUS_ENUM.COMPLETED || currentCanonical === STATUS_ENUM.CANCELLED) {
      const err = new Error('Cannot schedule pickup for a completed or cancelled deal.');
      err.status = 400;
      throw err;
    }

    let pMethod = (deal.payment_method || '').toUpperCase();
    if (!pMethod) {
      try {
        const paymentService = require('./paymentService');
        pMethod = (paymentService.getPaymentMethod(deal.id) || '').toUpperCase();
      } catch (e) {}
    }
    const pStatus = (deal.payment_status || '').toUpperCase();

    const {
      vehicleType,
      vehicle_type,
      vehicleNumber,
      vehicle_number,
      driverName,
      driver_name,
      contactName,
      contact_name,
      driverContact,
      driver_contact,
      contactNumber,
      contact_number,
      driverPhone,
      driver_phone,
      phone,
      pickupDate,
      pickup_date,
      pickupTime,
      pickup_time,
    } = payload;

    const vType = (vehicleType || vehicle_type || '10-Wheeler Truck').trim();
    const vNum = (vehicleNumber || vehicle_number || '').trim();
    const dName = (driverName || driver_name || contactName || contact_name || '').trim();
    const dContact = (driverContact || driver_contact || driverPhone || driver_phone || contactNumber || contact_number || phone || '').trim();
    const pDate = (pickupDate || pickup_date || '').trim();
    const pTime = (pickupTime || pickup_time || '10:00 AM').trim();

    if (!vNum || !dName || !dContact || !pDate) {
      const err = new Error('All vehicle details (Vehicle Number, Driver Name, Contact Number, Pickup Date) are required.');
      err.status = 400;
      throw err;
    }

    // Validate Pickup Date (not in the past by calendar date)
    const todayStr = new Date().toISOString().split('T')[0];
    if (pDate < todayStr) {
      const err = new Error('Cannot schedule pickup in the past. Please select today or a future date.');
      err.status = 400;
      throw err;
    }

    const locationStr = deal.pickup_location || deal.location || 'Hyderabad, Telangana';

    // Construct standardized serialization for buyer_requests.response_message
    const serializedLogistics = `Vehicle: ${vType} | Plate: ${vNum} | Driver: ${dName} | Contact: ${dContact} | Date: ${pDate} | Time: ${pTime} | Location: ${locationStr} | Transport: Buyer Arranged (${vType} (${vNum}))`;

    // 1. Update deals table
    const { error: dealErr } = await supabase
      .from('deals')
      .update({
        deal_status: 'Pickup Scheduled',
        shipment_status: 'Pickup Scheduled',
      })
      .eq('id', deal.id);

    if (dealErr) throw dealErr;

    // 2. Update buyer_requests table if linked
    if (deal.source_request_id) {
      try {
        await supabase
          .from('buyer_requests')
          .update({
            status: 'Pickup Scheduled',
            preferred_pickup_date: pDate,
            response_message: serializedLogistics,
            updated_at: new Date().toISOString(),
          })
          .eq('id', deal.source_request_id);
      } catch (rErr) {
        console.warn('⚠️ Buyer request update warning:', rErr.message);
      }
    }

    const updatedDeal = await this.getDealById(deal.id);

    // 3. Persist notification for Manufacturer in notifications table
    if (deal.manufacturer_id) {
      try {
        await notificationService.createNotification({
          userId: deal.manufacturer_id,
          title: 'Pickup Scheduled',
          description: `Pickup scheduled for Deal #${deal.deal_id} on ${pDate} at ${pTime}. (Buyer Arranged: ${vType} ${vNum})`,
          type: 'PICKUP_SCHEDULED',
          priority: 'High',
        });
        emitDealStatusUpdate(deal.manufacturer_id, updatedDeal);
        emitRequestStatusUpdate(deal.manufacturer_id, {
          requestId: deal.source_request_id,
          status: 'PICKUP_SCHEDULED',
          dealId: deal.deal_id,
        });
      } catch (nErr) {}
    }

    // Also emit to current actor
    try {
      emitDealStatusUpdate(user.id, updatedDeal);
    } catch (e) {}

    // Broadcast deal:status_changed to deal room
    emitDealStatusChanged(deal.id, updatedDeal, [deal.buyer_id, deal.manufacturer_id, user.id]);

    return updatedDeal;
  }

  // SPRINT 5: Manufacturer Confirms Material Pickup
  async confirmPickup(dealId, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const deal = await this.getDealById(dealId, user);
    const userCompId = user.company_id || user.companyId;
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    const isManufacturer =
      (deal.manufacturer_id && String(user.id) === String(deal.manufacturer_id)) ||
      (userCompId && Number(userCompId) === Number(deal.seller_company_id));

    if (!isManufacturer && !isAdmin) {
      const err = new Error('Unauthorized. Only the material manufacturer can confirm material pickup.');
      err.status = 403;
      throw err;
    }

    const currentCanonical = this.normalizeStatus(deal.status);
    if (currentCanonical !== STATUS_ENUM.PICKUP_SCHEDULED) {
      const err = new Error(`Cannot confirm pickup for deal in "${deal.deal_status}" status. Pickup must be scheduled first.`);
      err.status = 400;
      throw err;
    }

    // 1. Update deals table
    const { error: dealErr } = await supabase
      .from('deals')
      .update({
        deal_status: 'Material Collected',
        shipment_status: 'Material Collected',
      })
      .eq('id', deal.id);

    if (dealErr) throw dealErr;

    // 2. Update buyer_requests table
    if (deal.source_request_id) {
      try {
        await supabase
          .from('buyer_requests')
          .update({
            status: 'Picked Up',
            updated_at: new Date().toISOString(),
          })
          .eq('id', deal.source_request_id);
      } catch (rErr) {}
    }

    const updatedDeal = await this.getDealById(deal.id);

    // 3. Persist notification for Buyer
    if (deal.buyer_id) {
      try {
        await notificationService.createNotification({
          userId: deal.buyer_id,
          title: 'Material Collected',
          description: `Material has been collected for Deal #${deal.deal_id}.`,
          type: 'MATERIAL_COLLECTED',
          priority: 'High',
        });
        emitDealStatusUpdate(deal.buyer_id, updatedDeal);
        emitRequestStatusUpdate(deal.buyer_id, {
          requestId: deal.source_request_id,
          status: 'MATERIAL_COLLECTED',
          dealId: deal.deal_id,
        });
      } catch (nErr) {}
    }

    try {
      emitDealStatusUpdate(user.id, updatedDeal);
    } catch (e) {}

    // Broadcast deal:status_changed to deal room
    emitDealStatusChanged(deal.id, updatedDeal, [deal.buyer_id, deal.manufacturer_id, user.id]);

    // Auto-shutdown vehicle tracking on MATERIAL_COLLECTED
    try {
      const pickupTrackingService = require('./pickupTrackingService');
      await pickupTrackingService.autoShutdownTracking(deal.id);
    } catch (tErr) {}

    return updatedDeal;
  }


  // SPRINT 5: Complete Deal
  async completeDeal(dealId, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const deal = await this.getDealById(dealId, user);
    const userCompId = user.company_id || user.companyId;
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    const isBuyer =
      String(user.id) === String(deal.buyer_id) ||
      (userCompId && Number(userCompId) === Number(deal.buyer_company_id));

    const isManufacturer =
      (deal.manufacturer_id && String(user.id) === String(deal.manufacturer_id)) ||
      (userCompId && Number(userCompId) === Number(deal.seller_company_id));

    if (!isBuyer && !isManufacturer && !isAdmin) {
      const err = new Error('Unauthorized. You are not a party in this transaction.');
      err.status = 403;
      throw err;
    }

    const currentCanonical = this.normalizeStatus(deal.status);
    const pStatus = (deal.payment_status || '').toUpperCase();
    const isPaid = pStatus === 'PAYMENT_VERIFIED';

    if (!isPaid) {
      const err = new Error('Deal cannot be completed: Payment must be verified (PAYMENT_VERIFIED) before completion.');
      err.status = 400;
      throw err;
    }

    if (currentCanonical !== STATUS_ENUM.MATERIAL_COLLECTED && currentCanonical !== STATUS_ENUM.COMPLETED && deal.shipment_status !== 'Pickup Confirmed') {
      const err = new Error('Deal can only be completed after material has been loaded and handover verified via OTP.');
      err.status = 400;
      throw err;
    }

    const now = new Date().toISOString();

    // 1. Update deals table
    const { error: dealErr } = await supabase
      .from('deals')
      .update({
        deal_status: 'Completed',
        shipment_status: 'Pickup Confirmed',
        completed_at: now,
      })
      .eq('id', deal.id);

    if (dealErr) throw dealErr;

    // 2. Update buyer_requests table
    if (deal.source_request_id || deal.buyer_request_id) {
      try {
        await supabase
          .from('buyer_requests')
          .update({
            status: 'Completed',
            updated_at: now,
          })
          .eq('id', deal.source_request_id || deal.buyer_request_id);
      } catch (rErr) {}
    }

    // 3. Deduct material inventory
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
      } catch (mErr) {}
    }

    const updatedDeal = await this.getDealById(deal.id);

    // 3. Notify both Buyer and Manufacturer
    const parties = [deal.buyer_id, deal.manufacturer_id].filter(Boolean);
    for (const pId of parties) {
      try {
        await notificationService.createNotification({
          userId: pId,
          title: 'Deal Completed 🎉',
          description: `Deal #${deal.deal_id} has been completed.`,
          type: 'DEAL_COMPLETED',
          priority: 'High',
        });
        emitDealStatusUpdate(pId, updatedDeal);
      } catch (nErr) {}
    }

    // Broadcast deal:status_changed to deal room
    emitDealStatusChanged(deal.id, updatedDeal, [deal.buyer_id, deal.manufacturer_id, user.id]);

    // Recalculate platform impact and broadcast esg:metric_updated
    (async () => {
      try {
        const esgService = require('./esgService');
        const impact = await esgService.getPlatformImpact();
        emitEsgMetricUpdated(impact);
      } catch (e) {
        console.warn('⚠️ ESG update broadcast notice:', e.message);
      }
    })();

    try {
      const pickupTrackingService = require('./pickupTrackingService');
      await pickupTrackingService.autoShutdownTracking(deal.id);
    } catch (tErr) {}

    return updatedDeal;
  }



  async updateDealStatus(id, newStatus, user, payload = {}) {
    if (!supabase) throw new Error('Database disconnected.');

    const targetCanonical = this.normalizeStatus(newStatus);
    if (targetCanonical === STATUS_ENUM.PICKUP_SCHEDULED) {
      if (!payload.vehicleNumber || !payload.driverName || !payload.driverContact) {
        const err = new Error('Vehicle number, driver name, and driver contact number are required to schedule pickup.');
        err.status = 400;
        throw err;
      }
      const vDetails = {
        vehicleType: payload.vehicleType || 'Commercial Transport Vehicle',
        vehicleNumber: String(payload.vehicleNumber).trim(),
        driverName: String(payload.driverName || payload.contactName).trim(),
        driverContact: String(payload.driverContact || payload.contactNumber).trim(),
        pickupDate: payload.pickupDate || new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        pickupTime: payload.pickupTime || '10:00 AM',
      };
      return this.schedulePickup(id, vDetails, user);
    }
    if (targetCanonical === STATUS_ENUM.MATERIAL_COLLECTED) {
      return this.confirmPickup(id, user);
    }
    if (targetCanonical === STATUS_ENUM.COMPLETED) {
      const err = new Error('Direct status update to COMPLETED is prohibited. Deal completion requires backend OTP verification with verified payment and material loading.');
      err.status = 400;
      throw err;
    }

    const deal = await this.getDealById(id, user);
    const currentCanonical = this.normalizeStatus(deal.status);

    // Validate State Machine Transition
    const allowedNext = ALLOWED_TRANSITIONS[currentCanonical] || [];
    if (!allowedNext.includes(targetCanonical) && targetCanonical !== currentCanonical) {
      const err = new Error(
        `Invalid status transition from "${deal.deal_status}" (${currentCanonical}) to "${this.formatDisplayStatus(targetCanonical)}" (${targetCanonical}).`
      );
      err.status = 400;
      throw err;
    }

    // Role-specific action validation
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';
    const userCompId = user.company_id || user.companyId;

    const isBuyer =
      String(user.id) === String(deal.buyer_id) ||
      (userCompId && Number(userCompId) === Number(deal.buyer_company_id));

    const isManufacturer =
      (deal.manufacturer_id && String(user.id) === String(deal.manufacturer_id)) ||
      (userCompId && Number(userCompId) === Number(deal.seller_company_id));

    if (!isAdmin && !isBuyer && !isManufacturer) {
      const err = new Error('Unauthorized. You are not a party in this transaction.');
      err.status = 403;
      throw err;
    }

    const displayStatus = this.formatDisplayStatus(targetCanonical);
    const updatePayload = {
      deal_status: displayStatus,
    };

    if (targetCanonical === STATUS_ENUM.CANCELLED) {
      updatePayload.deal_status = 'Cancelled';
      updatePayload.shipment_status = 'Cancelled';
    }

    const { data: updated, error } = await supabase
      .from('deals')
      .update(updatePayload)
      .eq('id', deal.id)
      .select('*')
      .single();

    if (error) throw error;

    const enrichedUpdated = await this.getDealById(deal.id);

    // Sync Buyer Request status if linked
    if (deal.source_request_id) {
      try {
        let reqStatus = 'Accepted';
        if (targetCanonical === STATUS_ENUM.DEAL_CONFIRMED) reqStatus = 'Deal Confirmed';
        if (targetCanonical === STATUS_ENUM.CANCELLED) reqStatus = 'Cancelled';

        await supabase
          .from('buyer_requests')
          .update({ status: reqStatus, updated_at: new Date().toISOString() })
          .eq('id', deal.source_request_id);

        if (deal.buyer_id) {
          emitRequestStatusUpdate(deal.buyer_id, {
            requestId: deal.source_request_id,
            status: reqStatus,
            dealId: deal.deal_id,
          });
        }
      } catch (rErr) {
        console.warn('⚠️ Buyer request sync warning:', rErr.message);
      }
    }

    // Send notifications to counterparty
    const otherUserId = isBuyer ? deal.manufacturer_id : deal.buyer_id;
    if (otherUserId) {
      try {
        await notificationService.createNotification({
          userId: otherUserId,
          title: `Deal Status: ${displayStatus}`,
          description: `Deal #${deal.deal_id} (${deal.material_name}) is now [${displayStatus}].`,
          type: 'DEAL_UPDATED',
          priority: 'High',
        });
        emitDealStatusUpdate(otherUserId, enrichedUpdated);
      } catch (nErr) {}
    }

    // Also emit to current actor
    try {
      emitDealStatusUpdate(user.id, enrichedUpdated);
    } catch (sErr) {}

    // Broadcast deal:status_changed to deal room
    emitDealStatusChanged(deal.id, enrichedUpdated, [deal.buyer_id, deal.manufacturer_id, user.id]);

    return enrichedUpdated;
  }



  async markReadyForPickup(dealId, user) {
    return this.confirmPickup(dealId, user);
  }

  async markMaterialReceived(dealId, user) {
    return this.completeDeal(dealId, user);
  }

  async updateShipmentStatus(dealId, shipmentStatus, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const deal = await this.getDealById(dealId, user);

    const { data: updated, error } = await supabase
      .from('deals')
      .update({ shipment_status: shipmentStatus })
      .eq('id', deal.id)
      .select('*')
      .single();

    if (error) throw error;
    return await this.getDealById(deal.id);
  }

  async updatePaymentStatus(dealId, paymentStatus, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const deal = await this.getDealById(dealId, user);

    const { data: updated, error } = await supabase
      .from('deals')
      .update({ payment_status: paymentStatus })
      .eq('id', deal.id)
      .select('*')
      .single();

    if (error) throw error;
    return await this.getDealById(deal.id);
  }
}

module.exports = new DealService();
