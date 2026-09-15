const { supabase } = require('../config/postgres');
const dealService = require('./dealService');
const notificationService = require('./notificationService');
const graphBuilder = require('../utils/graphBuilder');
const predictionEngine = require('./predictionEngine');

class BuyerRequestService {
  checkMaterialConsistency(title, category) {
    if (!title || !category) return null;
    const normTitle = String(title).toLowerCase();
    const normCat = String(category).toLowerCase();

    const metalsKeywords = ['copper', 'aluminum', 'aluminium', 'steel', 'iron', 'brass', 'lead', 'zinc', 'scrap metal', 'wire'];
    const plasticsKeywords = ['hdpe', 'ldpe', 'pet', 'pvc', 'polypropylene', 'polymer', 'plastic', 'granules', 'resin', 'polyester'];
    const paperKeywords = ['cardboard', 'kraft', 'paper', 'pulp', 'carton', 'occ'];
    const chemicalKeywords = ['solvent', 'chemical', 'acid', 'alkali', 'oil', 'lubricant'];
    const textileKeywords = ['textile', 'cotton', 'yarn', 'fabric', 'fiber', 'fibre', 'denim'];

    const isMetalTitle = metalsKeywords.some((k) => normTitle.includes(k));
    const isPlasticTitle = plasticsKeywords.some((k) => normTitle.includes(k));
    const isPaperTitle = paperKeywords.some((k) => normTitle.includes(k));
    const isChemicalTitle = chemicalKeywords.some((k) => normTitle.includes(k));
    const isTextileTitle = textileKeywords.some((k) => normTitle.includes(k));

    if (isMetalTitle && normCat.includes('plastic')) return 'Material information requires review: Metal material indicated with Plastic category.';
    if (isPlasticTitle && normCat.includes('metal')) return 'Material information requires review: Plastic material indicated with Metal category.';
    if (isPaperTitle && (normCat.includes('metal') || normCat.includes('plastic'))) return 'Material information requires review: Paper material indicated with incompatible category.';
    if (isTextileTitle && (normCat.includes('metal') || normCat.includes('chemical'))) return 'Material information requires review: Textile fiber indicated with incompatible category.';

    return null;
  }

  async getValidBuyerCompanyId(buyerUser) {

    if (!supabase) return 1;

    let candidateId = buyerUser.company_id || buyerUser.companyId || null;

    // Check if candidate ID exists in companies table
    if (candidateId) {
      const { data: comp } = await supabase
        .from('companies')
        .select('id')
        .eq('id', candidateId)
        .single();
      if (comp?.id) return comp.id;
    }

    // Query user in DB to check assigned company
    if (buyerUser.id) {
      const { data: u } = await supabase
        .from('users')
        .select('id, email, company_id, full_name')
        .eq('id', buyerUser.id)
        .single();

      if (u?.company_id) {
        const { data: comp } = await supabase
          .from('companies')
          .select('id')
          .eq('id', u.company_id)
          .single();
        if (comp?.id) return comp.id;
      }

      // Auto-create company for buyer if unassigned
      try {
        const compName = `${u?.full_name || buyerUser.full_name || buyerUser.email?.split('@')[0] || 'Buyer'}'s Organization`;
        const { data: newComp } = await supabase
          .from('companies')
          .insert({
            company_name: compName,
            company_type: 'Buyer',
            city: 'Hyderabad',
          })
          .select('id')
          .single();

        if (newComp?.id) {
          await supabase.from('users').update({ company_id: newComp.id }).eq('id', buyerUser.id);
          return newComp.id;
        }
      } catch (cErr) {
        console.warn('Company auto-creation warning:', cErr.message);
      }
    }

    // Fallback to first existing company in DB
    const { data: anyComp } = await supabase.from('companies').select('id').limit(1).single();
    return anyComp?.id || null;
  }

  async createRequest(buyerUser, data) {
    const { materialId, requestedQuantity, offerPrice, message, preferredPickupDate, manufacturerId, title, materialName } = data;
    const reqTitle = title || materialName || 'Feedstock Requirement Request';

    if (!reqTitle || !reqTitle.trim()) {
      throw new Error('Requirement material name/title is required');
    }

    const qty = parseFloat(requestedQuantity);
    if (isNaN(qty) || qty <= 0) {
      throw new Error('Requested quantity must be a valid positive number');
    }

    const buyerCompanyId = await this.getValidBuyerCompanyId(buyerUser);
    let mId = materialId || null;
    let mfgId = manufacturerId || null;
    let mfgCompanyId = null;


    if (supabase && mId) {
      const { data: mat, error: matErr } = await supabase
        .from('materials')
        .select('id, company_id, quantity, title, status, availability')
        .eq('id', mId)
        .single();

      if (matErr || !mat) {
        throw new Error('Associated material does not exist or has been removed.');
      }

      if (mat.status === 'Inactive' || mat.status === 'Closed' || mat.status === 'Unavailable' || mat.availability === 'Unavailable') {
        throw new Error('Selected material is currently unavailable for new requests.');
      }

      if (qty > parseFloat(mat.quantity)) {
        throw new Error(`Requested quantity cannot exceed available stock (${mat.quantity})`);
      }

      mfgCompanyId = mat.company_id;



      const { data: mfgUser } = await supabase.from('users').select('id').eq('company_id', mat.company_id).limit(1);
      if (mfgUser && mfgUser.length > 0) mfgId = mfgUser[0].id;
    }

    if (supabase) {
      try {
        const { data: inserted, error } = await supabase
          .from('buyer_requests')
          .insert({
            material_id: mId,
            buyer_id: buyerUser.id,
            buyer_company_id: buyerCompanyId,
            manufacturer_id: mfgId,
            title: reqTitle.trim(),
            requested_quantity: qty,
            offer_price: parseFloat(offerPrice || 0),
            message: message || '',
            preferred_pickup_date: preferredPickupDate || null,
            status: 'Pending',
          })
          .select('*');

        if (!error && inserted && inserted.length > 0) {
          const newReq = inserted[0];
          try {
            await graphBuilder.createBuyerRequirementNode(newReq);
          } catch (gErr) {
            console.warn('⚠️ Neo4j Buyer Requirement graph sync warning:', gErr.message);
          }

          // Evaluate real AI matching against active manufacturer feedstock
          let bestScore = null;
          let bestReasons = [];
          const matchedMaterials = [];

          try {
            const { data: activeMats } = await supabase
              .from('materials')
              .select('*, company:companies(id, company_name, city)')
              .eq('status', 'Active');

            if (activeMats && activeMats.length > 0) {
              for (const aMat of activeMats) {
                const matchBreakdown = await predictionEngine.scoreMatchAsync(aMat, {
                  ...newReq,
                  category: data.category,
                  quality_grade: data.quality || data.preferredQuality,
                  preferred_location: data.preferredLocation || data.preferred_location,
                });

                if (matchBreakdown.overallScore >= 50) {
                  matchedMaterials.push({
                    materialId: aMat.id,
                    companyId: aMat.company_id,
                    score: matchBreakdown.overallScore,
                    reasons: matchBreakdown.reasons,
                  });
                }

                if (bestScore === null || matchBreakdown.overallScore > bestScore) {
                  bestScore = matchBreakdown.overallScore;
                  bestReasons = matchBreakdown.reasons;
                }
              }
            }
          } catch (aiErr) {
            console.warn('⚠️ AI Match evaluation notice:', aiErr.message);
          }

          // Notify directly targeted manufacturer or matched manufacturers
          if (mfgId) {
            try {
              await notificationService.createNotification({
                userId: mfgId,
                title: 'New Material Request',
                description: `${buyerUser.fullName || buyerUser.email || 'A buyer'} submitted a request for ${reqTitle}.`,
                type: 'REQUEST',
              });
            } catch (nErr) {}
          }

          // Notify all manufacturers with matching active feedstock (>= 50%)
          const notifiedCompanyIds = new Set(mfgCompanyId ? [mfgCompanyId] : []);
          for (const match of matchedMaterials) {
            if (match.companyId && !notifiedCompanyIds.has(match.companyId)) {
              notifiedCompanyIds.add(match.companyId);
              try {
                const { data: mfgUsers } = await supabase
                  .from('users')
                  .select('id')
                  .eq('company_id', match.companyId);

                if (mfgUsers && mfgUsers.length > 0) {
                  for (const u of mfgUsers) {
                    await notificationService.createNotification({
                      userId: u.id,
                      title: 'New Matched Buyer Requirement',
                      description: `New requirement for "${reqTitle}" matches your listed feedstock (${match.score}% score).`,
                      type: 'MATCH',
                      priority: 'High',
                    });
                  }
                }
              } catch (mErr) {}
            }
          }

          // Real-time socket broadcast
          const { emitRequirementCreated, emitMatchDetected } = require('../socket/socketEvents');
          emitRequirementCreated({
            ...newReq,
            title: reqTitle,
            quantity: qty,
            category: data.category || 'General',
            budget: offerPrice,
            location: data.preferredLocation || data.preferred_location || 'All India',
          });

          // Check matches >= 80% and emit match:detected
          for (const match of matchedMaterials) {
            if (match.score >= 80 && match.companyId) {
              (async () => {
                try {
                  const { data: mfgUsers } = await supabase.from('users').select('id').eq('company_id', match.companyId);
                  if (mfgUsers && mfgUsers.length > 0) {
                    for (const u of mfgUsers) {
                      emitMatchDetected(buyerUser.id, u.id, {
                        matchId: `match_req_${newReq.id}_${match.materialId}`,
                        listingId: match.materialId,
                        requirementId: newReq.id,
                        score: match.score,
                        materialName: reqTitle,
                        reasons: match.reasons,
                      });
                    }
                  }
                } catch (e) {}
              })();
            }
          }

          const consistency = this.checkMaterialConsistency(reqTitle, data.category);

          return {
            ...newReq,
            ai_match_score: bestScore,
            recommendation_reason: bestReasons,
            consistency_warning: consistency,
          };
        }
        if (error) throw error;
      } catch (err) {
        throw new Error(err.message || 'Failed to submit buyer requirement to database.');
      }
    }

    throw new Error('Failed to submit buyer request to database.');
  }

  async updateFullRequest(id, user, data) {
    if (!supabase) throw new Error('Database disconnected.');

    const { data: existing, error: checkErr } = await supabase
      .from('buyer_requests')
      .select('id, buyer_id')
      .eq('id', id)
      .single();

    if (checkErr || !existing) {
      const err = new Error('Buyer requirement not found.');
      err.status = 404;
      throw err;
    }

    if (user.role !== 'Admin' && user.role !== 'Administrator' && existing.buyer_id !== user.id) {
      const err = new Error('You are not authorized to modify this requirement.');
      err.status = 403;
      throw err;
    }

    const { title, materialName, requestedQuantity, offerPrice, message, preferredPickupDate, status } = data;

    if (requestedQuantity !== undefined) {
      const qty = parseFloat(requestedQuantity);
      if (isNaN(qty) || qty <= 0) {
        throw new Error('Requested quantity must be a valid positive number');
      }
    }

    const reqTitle = title || materialName;

    const { data: updated, error } = await supabase
      .from('buyer_requests')
      .update({
        ...(reqTitle && { title: reqTitle.trim() }),
        ...(requestedQuantity !== undefined && { requested_quantity: parseFloat(requestedQuantity) }),
        ...(offerPrice !== undefined && { offer_price: parseFloat(offerPrice) }),
        ...(message !== undefined && { message }),
        ...(preferredPickupDate !== undefined && { preferred_pickup_date: preferredPickupDate }),
        ...(status && { status }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    return updated;
  }

  async deleteRequest(id, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const { data: existing, error: checkErr } = await supabase
      .from('buyer_requests')
      .select('id, buyer_id')
      .eq('id', id)
      .single();

    if (checkErr || !existing) {
      const err = new Error('Buyer requirement not found.');
      err.status = 404;
      throw err;
    }

    if (user.role !== 'Admin' && user.role !== 'Administrator' && existing.buyer_id !== user.id) {
      const err = new Error('You are not authorized to delete this requirement.');
      err.status = 403;
      throw err;
    }

    const { error } = await supabase
      .from('buyer_requests')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return { message: 'Buyer requirement deleted successfully' };
  }

  async getAllRequests() {
    if (!supabase) return [];

    try {
      const { data: rawReqs, error: rawErr } = await supabase
        .from('buyer_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (rawErr) throw rawErr;

      const { data: companies } = await supabase.from('companies').select('id, company_name, city');
      const { data: materials } = await supabase.from('materials').select('*');
      const { data: users } = await supabase.from('users').select('id, full_name, email');
      const { data: deals } = await supabase.from('deals').select('id, deal_number, buyer_request_id');

      const compMap = new Map((companies || []).map((c) => [c.id, c]));
      const matMap = new Map((materials || []).map((m) => [m.id, m]));
      const userMap = new Map((users || []).map((u) => [u.id, u]));
      const dealReqMap = new Map((deals || []).filter((d) => d.buyer_request_id).map((d) => [Number(d.buyer_request_id), d]));
      const activeMaterials = (materials || []).filter((m) => m.status === 'Active');

      return (rawReqs || []).map((r) => {
        const mat = matMap.get(r.material_id);
        const buyerUser = userMap.get(r.buyer_id);
        const buyerComp = compMap.get(r.buyer_company_id);
        const mfgComp = mat ? compMap.get(mat.company_id) : (r.manufacturer_id ? compMap.get(userMap.get(r.manufacturer_id)?.company_id) : null);

        let aiScore = null;
        let reasons = [];

        if (mat) {
          const breakdown = predictionEngine.scoreMatch(mat, r);
          aiScore = breakdown.overallScore;
          reasons = breakdown.reasons;
        } else if (activeMaterials.length > 0) {
          let bestScore = -1;
          let bestBreakdown = null;
          for (const aMat of activeMaterials) {
            const breakdown = predictionEngine.scoreMatch(aMat, r);
            if (breakdown.overallScore > bestScore) {
              bestScore = breakdown.overallScore;
              bestBreakdown = breakdown;
            }
          }
          if (bestScore >= 0) {
            aiScore = bestScore;
            reasons = bestBreakdown?.reasons || [];
          }
        }

        const consistency = this.checkMaterialConsistency(mat?.title || r.title, r.category || mat?.category);
        const associatedDeal = dealReqMap.get(Number(r.id));

        return {
          ...r,
          deal_id: associatedDeal?.id || null,
          deal_number: associatedDeal?.deal_number || (associatedDeal ? `DEAL-2026-${associatedDeal.id}` : null),
          buyer_name: buyerUser?.full_name || buyerUser?.email || 'Platform Buyer',
          buyer_company_name: buyerComp?.company_name || 'Verified Company',
          material_title: mat?.title || r.title || 'Feedstock Requirement',
          category: r.category || mat?.category || 'General',
          unit: mat?.unit || r.unit || 'Tons',
          manufacturer_company_name: mfgComp?.company_name || 'Enterprise Supplier',
          city: buyerComp?.city || mfgComp?.city || 'Hyderabad',
          ai_match_score: aiScore,
          recommendation_reason: reasons,
          consistency_warning: consistency,
        };
      });
    } catch (err) {
      console.warn('⚠️ Supabase getAllRequests Exception:', err.message);
      return [];
    }
  }

  async getMyRequestsAsBuyer(buyerId) {
    if (!supabase) return [];

    try {
      const { data: rawReqs, error: rawErr } = await supabase
        .from('buyer_requests')
        .select('*')
        .eq('buyer_id', buyerId)
        .order('created_at', { ascending: false });

      if (rawErr) throw rawErr;

      const { data: companies } = await supabase.from('companies').select('id, company_name, city');
      const { data: materials } = await supabase.from('materials').select('*');
      const { data: users } = await supabase.from('users').select('id, full_name, email');
      const { data: deals } = await supabase.from('deals').select('id, deal_number, buyer_request_id');

      const compMap = new Map((companies || []).map((c) => [c.id, c]));
      const matMap = new Map((materials || []).map((m) => [m.id, m]));
      const userMap = new Map((users || []).map((u) => [u.id, u]));
      const dealReqMap = new Map((deals || []).filter((d) => d.buyer_request_id).map((d) => [Number(d.buyer_request_id), d]));

      const activeMaterials = (materials || []).filter((m) => m.status === 'Active');

      return (rawReqs || []).map((r) => {
        const mat = matMap.get(r.material_id);
        const mfgComp = mat ? compMap.get(mat.company_id) : (r.manufacturer_id ? compMap.get(userMap.get(r.manufacturer_id)?.company_id) : null);

        let aiScore = null;
        let reasons = [];
        let matchedMfgList = [];

        if (mat) {
          const breakdown = predictionEngine.scoreMatch(mat, r);
          aiScore = breakdown.overallScore;
          reasons = breakdown.reasons;
        } else if (activeMaterials.length > 0) {
          let bestScore = -1;
          let bestBreakdown = null;
          for (const aMat of activeMaterials) {
            const breakdown = predictionEngine.scoreMatch(aMat, r);
            if (breakdown.overallScore >= 50) {
              const comp = compMap.get(aMat.company_id);
              matchedMfgList.push({
                id: aMat.id,
                name: comp?.company_name || 'Verified Supplier',
                material: aMat.title,
                location: comp?.city || aMat.city || 'Hyderabad',
                distance: breakdown.distanceText,
                score: breakdown.overallScore,
                rating: '4.8',
              });
            }
            if (breakdown.overallScore > bestScore) {
              bestScore = breakdown.overallScore;
              bestBreakdown = breakdown;
            }
          }
          if (bestScore >= 0) {
            aiScore = bestScore;
            reasons = bestBreakdown?.reasons || [];
          }
        }

        const consistency = this.checkMaterialConsistency(mat?.title || r.title, r.category || mat?.category);
        const associatedDeal = dealReqMap.get(Number(r.id));

        return {
          ...r,
          deal_id: associatedDeal?.id || null,
          deal_number: associatedDeal?.deal_number || (associatedDeal ? `DEAL-2026-${associatedDeal.id}` : null),
          material_title: mat?.title || r.title || 'Feedstock Requirement',
          category: r.category || mat?.category || 'General',
          unit: mat?.unit || r.unit || 'Tons',
          manufacturer_company_name: mfgComp?.company_name || 'Enterprise Supplier',
          city: mfgComp?.city || r.preferred_location || 'Hyderabad',
          ai_match_score: aiScore,
          recommendation_reason: reasons,
          matched_manufacturers: matchedMfgList,
          consistency_warning: consistency,
        };
      });
    } catch (err) {
      console.error('❌ Supabase getMyRequestsAsBuyer Error:', err.message);
      return [];
    }
  }

  async getMyRequestsAsManufacturer(userId) {
    if (!supabase) return [];

    try {
      const { data: u } = await supabase.from('users').select('company_id').eq('id', userId).single();
      const userCompId = u?.company_id;

      // 1. Fetch raw requests
      const { data: rawReqs, error: rErr } = await supabase
        .from('buyer_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (rErr) throw rErr;

      const { data: companies } = await supabase.from('companies').select('id, company_name, city');
      const { data: materials } = await supabase.from('materials').select('*');
      const { data: users } = await supabase.from('users').select('id, full_name, email');
      const { data: deals } = await supabase.from('deals').select('id, deal_number, buyer_request_id');

      const compMap = new Map((companies || []).map((c) => [c.id, c]));
      const matMap = new Map((materials || []).map((m) => [m.id, m]));
      const userMap = new Map((users || []).map((u) => [u.id, u]));
      const dealReqMap = new Map((deals || []).filter((d) => d.buyer_request_id).map((d) => [Number(d.buyer_request_id), d]));

      // Active materials belonging to this manufacturer
      const myActiveMaterials = (materials || []).filter((m) => userCompId && m.company_id === userCompId && m.status === 'Active');

      const result = [];

      for (const r of (rawReqs || [])) {
        const mat = matMap.get(r.material_id);
        const buyerUser = userMap.get(r.buyer_id);
        const buyerComp = compMap.get(r.buyer_company_id);
        const isDirect = r.manufacturer_id === userId || (userCompId && mat?.company_id === userCompId);

        let aiScore = null;
        let reasons = [];
        let isRelevant = isDirect;

        if (isDirect && mat) {
          const breakdown = predictionEngine.scoreMatch(mat, r);
          aiScore = breakdown.overallScore;
          reasons = breakdown.reasons;
        } else if (!r.material_id && myActiveMaterials.length > 0) {
          // General buyer requirement: evaluate against manufacturer's active materials
          let bestScore = -1;
          let bestReasons = [];
          for (const myMat of myActiveMaterials) {
            const breakdown = predictionEngine.scoreMatch(myMat, r);
            if (breakdown.overallScore > bestScore) {
              bestScore = breakdown.overallScore;
              bestReasons = breakdown.reasons;
            }
          }
          if (bestScore >= 50) {
            isRelevant = true;
            aiScore = bestScore;
            reasons = bestReasons;
          }
        }

        if (isRelevant) {
          const consistency = this.checkMaterialConsistency(mat?.title || r.title, r.category || mat?.category);
          const associatedDeal = dealReqMap.get(Number(r.id));

          result.push({
            ...r,
            deal_id: associatedDeal?.id || null,
            deal_number: associatedDeal?.deal_number || (associatedDeal ? `DEAL-2026-${associatedDeal.id}` : null),
            buyer_name: buyerUser?.full_name || buyerUser?.email || 'Enterprise Buyer',
            buyer_company_name: buyerComp?.company_name || 'Verified Company',
            material_title: mat?.title || r.title || 'Feedstock Requirement',
            category: r.category || mat?.category || 'General',
            unit: mat?.unit || r.unit || 'Tons',
            city: buyerComp?.city || 'Hyderabad',
            ai_match_score: aiScore,
            recommendation_reason: reasons,
            consistency_warning: consistency,
          });
        }
      }

      return result;
    } catch (err) {
      console.error('❌ Supabase getMyRequestsAsManufacturer Error:', err.message);
      return [];
    }
  }

  normalizeStatus(st) {
    if (!st) return 'Pending';
    const s = String(st).trim().toUpperCase();
    if (s === 'PENDING') return 'Pending';
    if (s === 'ACCEPTED') return 'Accepted';
    if (s === 'REJECTED') return 'Rejected';
    if (s === 'DEAL_CONFIRMED' || s === 'DEAL CONFIRMED') return 'Deal Confirmed';
    if (s === 'PICKUP_SCHEDULED' || s === 'PICKUP SCHEDULED') return 'Pickup Scheduled';
    if (s === 'PICKED_UP' || s === 'PICKED UP') return 'Picked Up';
    if (s === 'COMPLETED') return 'Completed';
    if (s === 'CANCELLED') return 'Cancelled';
    return st;
  }

  async respondToRequest(id, user, data) {
    if (!supabase) throw new Error('Database disconnected.');

    // Fetch existing request
    const { data: existingReq, error: getErr } = await supabase
      .from('buyer_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (getErr || !existingReq) {
      const err = new Error('Buyer requirement not found.');
      err.status = 404;
      throw err;
    }

    // Fetch associated material directly
    let matObj = null;
    if (existingReq.material_id) {
      const { data: matData } = await supabase
        .from('materials')
        .select('id, company_id, status, availability, title, quantity')
        .eq('id', existingReq.material_id)
        .single();
      matObj = matData;
    }

    // Ownership Verification
    const userCompanyId = user.company_id || user.companyId;
    let isOwnerMfg =
      existingReq.manufacturer_id === user.id ||
      (userCompanyId && matObj?.company_id === userCompanyId);

    // If requirement was open/unassigned on the marketplace, any verified manufacturer can respond/accept
    if (!isOwnerMfg && !existingReq.manufacturer_id && (user.role === 'Manufacturer' || user.role === 'manufacturer')) {
      isOwnerMfg = true;
    }

    const isOwnerBuyer = existingReq.buyer_id === user.id;
    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';

    const targetStatus = this.normalizeStatus(data.status);
    const currentStatus = this.normalizeStatus(existingReq.status);

    // Transition Validation Rules
    if (targetStatus === 'Completed' || targetStatus === 'Picked Up' || targetStatus === 'Pickup Scheduled') {
      const err = new Error(
        `Direct transition to "${targetStatus}" on Buyer Request is prohibited. Once accepted, operational lifecycle actions (logistics, payment, OTP handover, and completion) must be conducted through the active Deal.`
      );
      err.status = 400;
      throw err;
    }

    const allowedTransitions = {
      'Pending': ['Accepted', 'Rejected', 'Pending'],
      'Accepted': ['Deal Confirmed', 'Rejected', 'Cancelled'],
      'Deal Confirmed': ['Cancelled'],
      'Completed': [],
      'Rejected': [],
      'Cancelled': [],
    };

    const validNext = allowedTransitions[currentStatus] || [];
    if (!validNext.includes(targetStatus) && targetStatus !== currentStatus) {
      const err = new Error(`Invalid status transition from "${currentStatus}" to "${targetStatus}".`);
      err.status = 400;
      throw err;
    }

    // Role-specific action validation:
    // If counter_price is present, Buyer or Manufacturer can accept the negotiated terms.
    // If initial request without counter_price, Manufacturer accepts or rejects.
    const hasCounterOffer = Boolean(existingReq.counter_price || data.counterPrice);
    if ((targetStatus === 'Accepted' || targetStatus === 'Rejected') && currentStatus === 'Pending') {
      if (!isOwnerMfg && !(hasCounterOffer && isOwnerBuyer) && !isAdmin) {
        const err = new Error('Unauthorized. You are not authorized to accept or reject this request.');
        err.status = 403;
        throw err;
      }
    } else {
      if (!isOwnerMfg && !isOwnerBuyer && !isAdmin) {
        const err = new Error('Unauthorized. You are not a party in this transaction.');
        err.status = 403;
        throw err;
      }
    }

    const { counterPrice, counterQuantity, responseMessage, pickupDate, pickupTime, pickupLocation, vehicleDetails } = data;

    // Material Availability Check
    if (targetStatus === 'Accepted') {
      if (
        matObj &&
        (matObj.status === 'Inactive' ||
          matObj.status === 'Closed' ||
          matObj.status === 'Unavailable' ||
          matObj.availability === 'Unavailable')
      ) {
        const err = new Error('Selected material is currently unavailable for deal creation.');
        err.status = 400;
        throw err;
      }
    }

    let finalPickupDate = pickupDate || data.preferred_pickup_date || existingReq.preferred_pickup_date;
    let finalMsg = responseMessage || data.message || existingReq.response_message;

    if (targetStatus === 'Pickup Scheduled') {
      const detailsArr = [];
      if (pickupTime) detailsArr.push(`Time: ${pickupTime}`);
      if (pickupLocation) detailsArr.push(`Location: ${pickupLocation}`);
      if (vehicleDetails) detailsArr.push(`Transport: Buyer Arranged (${vehicleDetails})`);
      if (detailsArr.length > 0) {
        finalMsg = detailsArr.join(' | ');
      }
    }

    const { data: updated, error } = await supabase
      .from('buyer_requests')
      .update({
        status: targetStatus,
        ...(!existingReq.manufacturer_id && isOwnerMfg && !isAdmin && { manufacturer_id: user.id }),
        ...(counterPrice && { counter_price: parseFloat(counterPrice) }),
        ...(counterQuantity && { counter_quantity: parseFloat(counterQuantity) }),
        ...(finalMsg !== undefined && { response_message: finalMsg }),
        ...(finalPickupDate && { preferred_pickup_date: finalPickupDate }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;

    console.log(`[STATUS TRANSITION] Request #${id}: ${currentStatus} -> ${targetStatus} (by User #${user.id})`);

    const reqTitle = existingReq.title || matObj?.title || 'Material Feedstock';
    const reqQty = parseFloat(existingReq.requested_quantity || 1);
    const otherPartyUserId = isOwnerBuyer ? existingReq.manufacturer_id : existingReq.buyer_id;

    // Retrieve Manufacturer company/name for clear notification messaging
    let mfgName = 'Verified Supplier';
    try {
      if (matObj?.company_id) {
        const { data: comp } = await supabase.from('companies').select('company_name').eq('id', matObj.company_id).single();
        if (comp?.company_name) mfgName = comp.company_name;
      } else if (user?.company_name) {
        mfgName = user.company_name;
      } else if (user?.fullName) {
        mfgName = user.fullName;
      }
    } catch (cErr) {}

    // Sync deal record & trigger notifications per status
    let createdDeal = null;
    try {
      if (targetStatus === 'Accepted') {
        const sellerCompId = matObj?.company_id || userCompanyId || 1;
        createdDeal = await dealService.createDealFromRequest({
          ...updated,
          seller_company_id: sellerCompId,
        });
      } else if (targetStatus === 'Rejected') {
        await notificationService.createNotification({
          userId: existingReq.buyer_id,
          title: 'Request Rejected',
          description: `Your request for "${reqTitle}" was rejected by ${mfgName}.`,
          type: 'REQUEST_REJECTED',
          priority: 'High',
        });
      } else if (targetStatus === 'Deal Confirmed') {
        await supabase
          .from('deals')
          .update({ deal_status: 'Deal Confirmed', updated_at: new Date().toISOString() })
          .eq('buyer_request_id', id);
      }
    } catch (nErr) {
      console.warn('⚠️ Lifecycle event notification/deal sync notice:', nErr.message);
    }

    // Targeted Socket.IO Real-Time Event Notification to Specific Buyer & Manufacturer
    try {
      const { emitRequestStatusUpdate } = require('../socket/socketEvents');
      const socketPayload = {
        requestId: id,
        status: targetStatus.toUpperCase().replace(/\s+/g, '_'),
        rawStatus: targetStatus,
        materialName: reqTitle,
        manufacturerName: mfgName,
        updatedAt: updated.updated_at,
      };

      if (existingReq.buyer_id) {
        emitRequestStatusUpdate(existingReq.buyer_id, socketPayload);
      }
      if (existingReq.manufacturer_id) {
        emitRequestStatusUpdate(existingReq.manufacturer_id, socketPayload);
      }
    } catch (sockErr) {
      console.warn('⚠️ Socket emission error:', sockErr.message);
    }

    return {
      ...updated,
      deal: createdDeal,
      deal_id: createdDeal?.id || null,
      deal_number: createdDeal?.deal_number || createdDeal?.deal_id || null,
    };
  }

  // Aliases for controller compatibility
  async getBuyerRequests(buyerId) {
    return this.getMyRequestsAsBuyer(buyerId);
  }

  async getManufacturerIncomingRequests(userId) {
    return this.getMyRequestsAsManufacturer(userId);
  }

  async updateRequestStatus(id, user, data) {
    return this.respondToRequest(id, user, data);
  }

  async getRequestById(id) {
    if (!supabase) throw new Error('Database disconnected.');

    try {
      const { data: req, error } = await supabase
        .from('buyer_requests')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !req) throw new Error('Buyer request not found');

      const { data: companies } = await supabase.from('companies').select('id, company_name, city');
      const { data: materials } = await supabase.from('materials').select('id, title, unit, company_id');
      const { data: users } = await supabase.from('users').select('id, full_name, email');
      const { data: deals } = await supabase.from('deals').select('id, deal_number').eq('buyer_request_id', id).limit(1);

      const compMap = new Map((companies || []).map((c) => [c.id, c]));
      const matMap = new Map((materials || []).map((m) => [m.id, m]));
      const userMap = new Map((users || []).map((u) => [u.id, u]));
      const associatedDeal = deals && deals.length > 0 ? deals[0] : null;

      const mat = matMap.get(req.material_id);
      const buyerUser = userMap.get(req.buyer_id);
      const buyerComp = compMap.get(req.buyer_company_id);

      return {
        ...req,
        deal_id: associatedDeal?.id || null,
        deal_number: associatedDeal?.deal_number || (associatedDeal ? `DEAL-2026-${associatedDeal.id}` : null),
        buyer_name: buyerUser?.full_name || buyerUser?.email || 'Enterprise Buyer',
        buyer_company_name: buyerComp?.company_name || 'Unknown Company',
        material_title: mat?.title || req.title || 'Feedstock Requirement',
        unit: mat?.unit || 'Tons',
        city: buyerComp?.city || '',
      };
    } catch (err) {
      throw new Error(err.message || 'Buyer request not found');
    }
  }

  async deleteRequest(id, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const { data: existingReq, error: getErr } = await supabase
      .from('buyer_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (getErr || !existingReq) {
      const err = new Error('Buyer requirement not found.');
      err.status = 404;
      throw err;
    }

    const isAdmin = user.role === 'Admin' || user.role === 'Administrator';
    const isOwner = String(existingReq.buyer_id) === String(user.id);

    if (!isOwner && !isAdmin) {
      const err = new Error('Forbidden: You are not authorized to delete another buyer requirement.');
      err.status = 403;
      throw err;
    }

    const { error: delErr } = await supabase
      .from('buyer_requests')
      .delete()
      .eq('id', id);

    if (delErr) throw delErr;

    return { message: 'Buyer requirement deleted successfully' };
  }
}


module.exports = new BuyerRequestService();
