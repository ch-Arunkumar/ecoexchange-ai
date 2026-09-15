const { supabase } = require('../config/postgres');
const graphBuilder = require('../utils/graphBuilder');
const imageVerificationService = require('./imageVerificationService');
const cloudinaryStorageService = require('./cloudinaryStorageService');

// In-memory verification registry for dynamic fallback
const verificationRegistry = new Map();


class MaterialService {
  async getCompanyIdForUser(user) {
    if (user.company_id || user.companyId) {
      return user.company_id || user.companyId;
    }
    if (supabase && user.id) {
      const { data } = await supabase.from('users').select('company_id').eq('id', user.id).single();
      if (data?.company_id) return data.company_id;
    }
    return 1;
  }

  async createMaterial(user, data) {
    const {
      title,
      description,
      category,
      quantity,
      unit,
      qualityGrade,
      price,
      city,
      locationAddress,
      locationCity,
      locationState,
      locationCountry,
      locationPostalCode,
      locationSource,
      latitude,
      longitude,
      verificationStatus,
      verificationConfidence,
      verificationMessage,
      fileName,
      mimeType,
      images,
    } = data;
    
    if (!title || !title.trim()) throw new Error('Material title/name is required');
    if (!category || !category.trim()) throw new Error('Material category is required');

    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      throw new Error('Quantity must be a valid positive number');
    }

    const companyId = await this.getCompanyIdForUser(user);
    const prc = parseFloat(price || 0);
    const carbonSaving = Math.round(qty * 1.8 * 100) / 100;

    // Validate coordinates if provided
    let parsedLat = latitude !== undefined && latitude !== null && latitude !== '' ? parseFloat(latitude) : null;
    let parsedLng = longitude !== undefined && longitude !== null && longitude !== '' ? parseFloat(longitude) : null;

    if (parsedLat !== null && (isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90)) {
      throw new Error('Invalid latitude. Must be between -90 and 90.');
    }
    if (parsedLng !== null && (isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180)) {
      throw new Error('Invalid longitude. Must be between -180 and 180.');
    }

    const resolvedCity = (locationCity || city || '').trim();
    const resolvedAddress = (locationAddress || resolvedCity || '').trim();

    // Material Listing Status & Image Evidence Documentation
    let vStatus = 'VERIFIED';
    let vConf = null;
    let vMsg = Array.isArray(images) && images.length > 0
      ? `${images.length} physical material image(s) attached for buyer review.`
      : 'Manufacturer declared listing with attached specifications.';
    let detectedMat = title;


    if (supabase) {
      const basePayload = {
        company_id: companyId,
        title: title.trim(),
        description: description || '',
        category: category.trim(),
        quantity: qty,
        unit: unit || 'Tons',
        quality_grade: qualityGrade || 'Grade A',
        price: prc,
        latitude: parsedLat,
        longitude: parsedLng,
        carbon_saving: vStatus === 'MISMATCH' ? 0 : carbonSaving,
        availability: 'Available',
        status: 'Active',
      };


      // Try inserting with location and verification columns first
      let { data: inserted, error } = await supabase
        .from('materials')
        .insert({
          ...basePayload,
          verification_status: vStatus,
          verification_confidence: vConf,
          verification_message: vMsg,
        })
        .select('*');

      // If schema cache indicates columns do not exist in remote Supabase table, fallback to base columns
      if (error) {
        console.warn('ℹ Supabase initial insert notice (trying basePayload fallback):', error.message);
        const fallbackRes = await supabase
          .from('materials')
          .insert(basePayload)
          .select('*');
        inserted = fallbackRes.data;
        error = fallbackRes.error;
      }

      if (error) {
        console.error('❌ Supabase material insertion error:', error.message);
        throw new Error(error.message || 'Failed to insert material into database.');
      }

      if (inserted && inserted.length > 0) {
        const matId = inserted[0].id;
        const uploadedUrls = [];

        // Upload images concurrently to Cloudinary and persist to material_images table
        if (Array.isArray(images) && images.length > 0) {
          try {
            const uploadPromises = images.map(async (img, idx) => {
              const rawData = typeof img === 'string' ? img : (img.base64 || img.url || img.secureUrl || null);
              if (!rawData) return null;
              let finalUrl = rawData;
              if (rawData.startsWith('data:image')) {
                const cRes = await cloudinaryStorageService.uploadBase64(rawData, {
                  category: 'material',
                  companyId,
                });
                if (cRes?.secureUrl) finalUrl = cRes.secureUrl;
              }
              return {
                material_id: matId,
                image_url: finalUrl,
                is_primary: idx === 0,
              };
            });

            const results = (await Promise.all(uploadPromises)).filter(Boolean);
            if (results.length > 0) {
              uploadedUrls.push(...results);
              await supabase.from('material_images').insert(results);
            }
          } catch (imgErr) {
            console.warn('⚠️ material_images insert notice:', imgErr.message);
          }
        }



        const verificationObj = {
          verification_status: vStatus,
          verification_confidence: vConf,
          verification_message: vMsg,
          detected_material: detectedMat,
          verified_at: new Date().toISOString(),
          calculation_status: 'Active',
        };
        verificationRegistry.set(matId.toString(), verificationObj);

        const primaryUrl = uploadedUrls[0]?.image_url || images?.[0]?.url || images?.[0]?.base64 || null;
        const allUrls = uploadedUrls.length > 0 ? uploadedUrls.map((u) => u.image_url) : (Array.isArray(images) ? images.map(i => typeof i === 'string' ? i : i.base64 || i.url) : []);

        const newMat = {
          ...inserted[0],
          ...verificationObj,
          images: allUrls,
          image: primaryUrl,
          image_url: primaryUrl,
        };


        try {
          await graphBuilder.createMaterialNode({ ...newMat, city: city || 'Hyderabad' });
        } catch (gErr) {
          console.warn('⚠️ Neo4j Material Node sync warning:', gErr.message);
        }

        // Emit real-time material:created event to public feed
        const { emitMaterialCreated, emitMatchDetected } = require('../socket/socketEvents');
        emitMaterialCreated(newMat);

        // Asynchronously check for high compatibility matches with active buyer requirements
        (async () => {
          try {
            const predictionEngine = require('./predictionEngine');
            const recommendations = await predictionEngine.getRecommendationsForUser(user);
            if (Array.isArray(recommendations)) {
              for (const rec of recommendations) {
                const score = Number(rec.score || rec.compatibilityScore || rec.overallScore || 0);
                if (score >= 80 && (rec.materialId === newMat.id || rec.id === newMat.id)) {
                  emitMatchDetected(rec.buyerId || rec.buyer_id, user.id, {
                    ...rec,
                    matchId: `match_${newMat.id}_${rec.requirementId || Date.now()}`,
                    listingId: newMat.id,
                    score,
                  });
                }
              }
            }
          } catch (mErr) {
            console.warn('⚠️ Post-creation AI matching evaluation notice:', mErr.message);
          }
        })();

        return newMat;
      }
    }

    throw new Error('Failed to create material listing in database.');
  }

  async getAllMaterials(filters = {}) {
    if (!supabase) return [];

    try {
      let query = supabase
        .from('materials')
        .select(`
          *,
          company:companies!materials_company_id_fkey (company_name, city, state)
        `)
        .eq('status', 'Active')
        .order('created_at', { ascending: false });

      if (filters.category && filters.category !== 'All') {
        query = query.eq('category', filters.category);
      }

      const { data: materials, error } = await query;
      const list = materials || [];
      const matIds = list.map((m) => m.id);

      // Fetch all attached material images in one batch
      let imgMap = new Map();
      if (matIds.length > 0) {
        try {
          const { data: allImages } = await supabase
            .from('material_images')
            .select('material_id, image_url, is_primary')
            .in('material_id', matIds)
            .order('is_primary', { ascending: false });

          (allImages || []).forEach((img) => {
            if (!imgMap.has(img.material_id)) imgMap.set(img.material_id, []);
            imgMap.get(img.material_id).push(img.image_url);
          });
        } catch (iErr) {}
      }

      return list.map((m) => {
        const vCached = verificationRegistry.get(m.id.toString()) || {};
        const matImgs = imgMap.get(m.id) || [];
        const primaryImg = matImgs[0] || m.image_url || m.image || null;

        return {
          ...m,
          images: matImgs,
          image: primaryImg,
          image_url: primaryImg,
          verification_status: m.verification_status || vCached.verification_status || 'VERIFIED',
          verification_confidence: m.verification_confidence || vCached.verification_confidence || null,
          verification_message: m.verification_message || vCached.verification_message || 'Active listing with attached physical evidence',
          company_name: m.company?.company_name || 'Industrial Partner',
          city: m.company?.city || 'Industrial Zone',
          state: m.company?.state || '',
        };
      });
    } catch (err) {
      console.warn('⚠️ Supabase Materials Fetch Exception:', err.message);
      return [];
    }
  }

  async getMaterialById(id) {
    if (!supabase) throw new Error('Database disconnected.');

    try {
      const { data: mat, error } = await supabase
        .from('materials')
        .select(`
          *,
          company:companies!materials_company_id_fkey (company_name, city, state, gst_number, business_license)
        `)
        .eq('id', id)
        .single();

      const rawMat = mat || (await supabase.from('materials').select('*').eq('id', id).single()).data;
      if (!rawMat) throw new Error('Material listing not found');

      // Fetch images for this specific material
      let imgUrls = [];
      try {
        const { data: mImgs } = await supabase
          .from('material_images')
          .select('image_url, is_primary')
          .eq('material_id', id)
          .order('is_primary', { ascending: false });
        imgUrls = (mImgs || []).map((i) => i.image_url);
      } catch (iErr) {}

      const vCached = verificationRegistry.get(id.toString()) || {};
      const primaryImg = imgUrls[0] || rawMat.image_url || rawMat.image || null;

      return {
        ...rawMat,
        images: imgUrls,
        image: primaryImg,
        image_url: primaryImg,
        verification_status: rawMat.verification_status || vCached.verification_status || 'VERIFIED',
        verification_confidence: rawMat.verification_confidence || vCached.verification_confidence || null,
        verification_message: rawMat.verification_message || vCached.verification_message || 'Active listing with attached physical evidence',
        company_name: rawMat.company?.company_name || 'Industrial Partner',
        city: rawMat.company?.city || 'Industrial Zone',
        state: rawMat.company?.state || '',
        gst_number: rawMat.company?.gst_number || '',
        business_license: rawMat.company?.business_license || '',
      };
    } catch (err) {
      throw new Error(err.message || 'Material listing not found');
    }
  }

  async getMyListings(user) {
    if (!supabase) return [];

    try {
      const companyId = await this.getCompanyIdForUser(user);
      const { data: materials, error } = await supabase
        .from('materials')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (materials || []).map((m) => {
        const vCached = verificationRegistry.get(m.id.toString()) || {};
        return {
          ...m,
          verification_status: m.verification_status || vCached.verification_status || 'PENDING_VERIFICATION',
          verification_confidence: m.verification_confidence || vCached.verification_confidence || null,
        };
      });
    } catch (err) {
      console.warn('⚠️ Supabase getMyListings Warning:', err.message);
      return [];
    }
  }

  // SPRINT 7: Verify Material Image with Ownership Validation
  async verifyListingImage(id, user, imagePayload = {}) {
    if (!supabase) throw new Error('Database disconnected.');

    const companyId = await this.getCompanyIdForUser(user);

    // Verify ownership (Manufacturer can only verify their own listing, Admin can verify all)
    const { data: existing, error: checkErr } = await supabase
      .from('materials')
      .select('id, company_id, title, category, quantity, price')
      .eq('id', id)
      .single();

    if (checkErr || !existing) {
      const err = new Error('Material listing not found.');
      err.status = 404;
      throw err;
    }

    if (user.role !== 'Admin' && user.role !== 'Administrator' && existing.company_id !== companyId) {
      const err = new Error('Forbidden: You are not authorized to verify another manufacturer\'s material listing.');
      err.status = 403;
      throw err;
    }

    const vResult = await imageVerificationService.verifyMaterialImage({
      materialType: imagePayload.materialType || existing.title,
      wasteCategory: imagePayload.wasteCategory || existing.category,
      fileName: imagePayload.fileName,
      mimeType: imagePayload.mimeType,
      images: imagePayload.images,
      imageBase64: imagePayload.imageBase64,
    });

    const vStatus = vResult.verification_status || vResult.verificationStatus;
    const vConf = vResult.confidence || vResult.verification_confidence;
    const vObs = vResult.observations || vResult.reason;

    const verificationObj = {
      verification_status: vStatus,
      verification_confidence: vConf,
      verification_message: vObs,
      detected_material: vResult.detected_material || vResult.detectedMaterial,
      verified_at: vStatus === 'VERIFIED' ? new Date().toISOString() : null,
      calculation_status: vStatus === 'MISMATCH' ? 'Calculation unavailable until material is verified' : 'Active',
    };
    verificationRegistry.set(id.toString(), verificationObj);

    // Update material record in database
    const updatePayload = {
      verification_status: vStatus,
      verification_confidence: vConf,
      verification_message: vObs,
      updated_at: new Date().toISOString(),
    };

    if (vStatus === 'MISMATCH') {
      updatePayload.carbon_saving = 0;
    }

    try {
      await supabase
        .from('materials')
        .update(updatePayload)
        .eq('id', id);
    } catch (uErr) {}

    return {
      materialId: id,
      ...vResult,
      calculationStatus: vStatus === 'MISMATCH' ? 'Calculation unavailable until material is verified' : 'Active',
    };
  }

  // SPRINT 7: Get Verification Details
  async getVerificationDetails(id) {
    const mat = await this.getMaterialById(id);
    const vCached = verificationRegistry.get(id.toString()) || {};
    const status = vCached.verification_status || mat.verification_status || 'PENDING_VERIFICATION';

    return {
      materialId: mat.id,
      title: mat.title,
      category: mat.category,
      verificationStatus: status,
      verificationConfidence: vCached.verification_confidence || mat.verification_confidence || null,
      verificationObservations: vCached.verification_message || mat.verification_message || 'Verification details recorded in database',
      verifiedAt: vCached.verified_at || mat.verified_at || mat.created_at,
      calculationStatus: status === 'MISMATCH' ? 'Calculation unavailable until material is verified' : 'Active',
    };
  }

  async updateMaterial(id, data, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const companyId = await this.getCompanyIdForUser(user);

    // Verify ownership
    const { data: existing, error: checkErr } = await supabase
      .from('materials')
      .select('id, company_id, title, category')
      .eq('id', id)
      .single();

    if (checkErr || !existing) {
      throw new Error('Material listing not found.');
    }

    if (user.role !== 'Admin' && user.role !== 'Administrator' && existing.company_id !== companyId) {
      const err = new Error('You are not authorized to update this material.');
      err.status = 403;
      throw err;
    }

    const { title, description, category, quantity, price, qualityGrade, status, newImageUploaded, fileName, mimeType, images } = data;
    if (quantity !== undefined) {
      const qty = parseFloat(quantity);
      if (isNaN(qty) || qty <= 0) {
        throw new Error('Quantity must be a valid positive number');
      }
    }

    const baseUpdateFields = {
      ...(title && { title: title.trim() }),
      ...(description !== undefined && { description }),
      ...(category && { category: category.trim() }),
      ...(quantity !== undefined && { quantity: parseFloat(quantity) }),
      ...(price !== undefined && { price: parseFloat(price) }),
      ...(qualityGrade && { quality_grade: qualityGrade }),
      ...(status && { status }),
      updated_at: new Date().toISOString(),
    };

    let vStatus = null;
    let vConf = null;
    let vObs = null;

    // SPRINT 7: Image Versioning - If new image is uploaded, RESET verification and re-analyze
    if (newImageUploaded || fileName || (Array.isArray(images) && images.length > 0)) {
      console.log('🔄 New image uploaded for material #', id, '— Resetting and re-running AI verification...');
      const vResult = await imageVerificationService.verifyMaterialImage({
        materialType: title || existing.title,
        wasteCategory: category || existing.category,
        fileName,
        mimeType,
        images,
      });

      vStatus = vResult.verification_status || vResult.verificationStatus;
      vConf = vResult.confidence || vResult.verification_confidence;
      vObs = vResult.observations || vResult.reason;

      const verificationObj = {
        verification_status: vStatus,
        verification_confidence: vConf,
        verification_message: vObs,
        detected_material: vResult.detected_material || vResult.detectedMaterial,
        verified_at: vStatus === 'VERIFIED' ? new Date().toISOString() : null,
        calculation_status: vStatus === 'MISMATCH' ? 'Calculation unavailable until material is verified' : 'Active',
      };
      verificationRegistry.set(id.toString(), verificationObj);
    }

    let updated = null;

    try {
      const fullUpdateFields = {
        ...baseUpdateFields,
        ...(vStatus && { verification_status: vStatus }),
        ...(vConf !== null && { verification_confidence: vConf }),
        ...(vObs && { verification_message: vObs }),
      };

      const res = await supabase
        .from('materials')
        .update(fullUpdateFields)
        .eq('id', id)
        .select('*')
        .single();

      if (res.error) throw res.error;
      updated = res.data;
    } catch (e) {
      // Fallback update to standard columns
      const fallbackRes = await supabase
        .from('materials')
        .update(baseUpdateFields)
        .eq('id', id)
        .select('*')
        .single();

      if (fallbackRes.error) throw fallbackRes.error;
      updated = fallbackRes.data;
    }

    const vCached = verificationRegistry.get(id.toString()) || {};
    return {
      ...updated,
      verification_status: vStatus || vCached.verification_status || updated.verification_status,
      verification_confidence: vConf !== null ? vConf : vCached.verification_confidence,
      verification_message: vObs || vCached.verification_message,
    };
  }

  async deleteMaterial(id, user) {
    if (!supabase) throw new Error('Database disconnected.');

    const companyId = await this.getCompanyIdForUser(user);

    // Verify ownership
    const { data: existing, error: checkErr } = await supabase
      .from('materials')
      .select('id, company_id')
      .eq('id', id)
      .single();

    if (checkErr || !existing) {
      throw new Error('Material listing not found.');
    }

    if (user.role !== 'Admin' && user.role !== 'Administrator' && existing.company_id !== companyId) {
      const err = new Error('You are not authorized to delete this material.');
      err.status = 403;
      throw err;
    }

    verificationRegistry.delete(id.toString());
    const { error } = await supabase.from('materials').delete().eq('id', id);
    if (error) throw error;
    return { id };
  }
}

module.exports = new MaterialService();
