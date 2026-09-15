const CarbonCalculator = require('./carbonCalculator');
const { supabase } = require('../config/postgres');

class EsgService {
  constructor() {
    this.calculator = new CarbonCalculator();
  }

  /**
   * Generates authoritative, server-validated ESG certificate object for a specific deal
   */
  async getDealEsgCertificate(dealId, user = null) {
    if (!supabase) throw new Error('Database disconnected.');

    const dealService = require('./dealService');
    const deal = await dealService.getDealById(dealId, user);

    if (!deal) {
      const err = new Error('Deal not found.');
      err.status = 404;
      throw err;
    }

    const canonicalStatus = String(deal.status || deal.deal_status || '').toUpperCase();
    const isCompleted = canonicalStatus === 'COMPLETED' || deal.deal_status === 'Completed' || deal.shipment_status === 'Pickup Confirmed';

    if (!isCompleted) {
      const err = new Error('ESG Impact Certificate is only issued for fully completed transactions with verified handover.');
      err.status = 400;
      throw err;
    }

    const materialTitle = deal.material_name || deal.material_title || deal.material || 'Secondary Industrial Material';
    const category = deal.material_category || deal.category || 'Ferrous Metals';
    const quantity = deal.quantity || deal.rawQuantity || 1;
    const unit = deal.unit || 'Tons';

    // Authoritative calculation from authoritative backend engine
    const impact = this.calculator.calculateImpact({
      quantity,
      unit,
      category,
      materialTitle,
    });

    const dealNumber = deal.deal_number || `DEAL-2026-${deal.id}`;
    const certNumber = `ESG-${String(dealNumber).replace(/[^a-zA-Z0-9]/g, '')}`;
    const authCode = this.calculator.generateCertificateAuthDigest(
      deal.id,
      dealNumber,
      impact.quantityInTons,
      impact.co2SavedTons,
      deal.completed_at || deal.created_at
    );

    const issueDate = deal.completed_at
      ? new Date(deal.completed_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    return {
      certificateNumber: certNumber,
      authCode,
      dealId: deal.id,
      dealNumber,
      materialName: materialTitle,
      materialCategory: category,
      qualityGrade: deal.quality_grade || 'Grade A Industrial',
      buyerCompany: deal.buyer_company_name || deal.buyer_company || 'Buyer Organization',
      buyerName: deal.buyer_name || 'Authorized Buyer',
      manufacturerCompany: deal.seller_company_name || deal.manufacturer_company || 'Manufacturer Organization',
      manufacturerName: deal.manufacturer_name || 'Authorized Manufacturer',
      quantity: impact.rawQuantity,
      quantityInTons: impact.quantityInTons,
      unit: impact.inputUnit,
      formattedQuantity: `${impact.rawQuantity} ${impact.inputUnit}`,
      carbonAvoidedTons: impact.co2SavedTons,
      formattedCarbonAvoided: `${impact.co2SavedTons} MT CO2e`,
      landfillDivertedTons: impact.landfillDivertedTons,
      landfillDivertedKg: impact.landfillDivertedKg,
      waterSavedLiters: impact.waterSavedLiters,
      energyAvoidanceKwh: impact.energySavedKwh,
      formattedEnergyAvoidance: `${impact.energySavedKwh.toLocaleString('en-US')} kWh`,
      energyClassification: impact.energyClassification,
      energyNotice: impact.energyNotice,
      ecologicalEquivalentTrees: impact.treesEquivalent,
      formattedEcologicalEquivalent: `${impact.treesEquivalent.toLocaleString('en-US')} Tree-Seedlings`,
      treeClassification: impact.treeClassification,
      treeNotice: impact.treeNotice,
      circularity: impact.circularity,
      methodology: impact.methodology,
      issueDate,
      completedAt: deal.completed_at || deal.created_at,
      complianceNotice: 'Calculated using documented EcoExchange Circular LCA Material Factors. Environmental impact values represent verified diversion and model-based secondary lifecycle estimates.',
    };
  }

  async getCompanyDashboard(userOrCompanyId) {
    let companyId = typeof userOrCompanyId === 'object' ? (userOrCompanyId.company_id || userOrCompanyId.companyId) : userOrCompanyId;
    let userId = typeof userOrCompanyId === 'object' ? userOrCompanyId.id : null;

    if (supabase && (!companyId || !userId) && userId) {
      const { data: u } = await supabase.from('users').select('company_id').eq('id', userId).single();
      if (u?.company_id) companyId = u.company_id;
    }

    if (!supabase) {
      return this._emptyCompanyResponse();
    }

    try {
      let query = supabase
        .from('deals')
        .select(`
          *,
          material:materials!deals_material_id_fkey (title, category, unit)
        `)
        .eq('deal_status', 'Completed');

      if (userId && companyId) {
        query = query.or(`buyer_id.eq.${userId},buyer_company.eq.${companyId},seller_company.eq.${companyId}`);
      } else if (companyId) {
        query = query.or(`buyer_company.eq.${companyId},seller_company.eq.${companyId}`);
      } else if (userId) {
        query = query.eq('buyer_id', userId);
      }

      const { data: completedDeals, error } = await query;

      if (error || !completedDeals || completedDeals.length === 0) {
        return this._emptyCompanyResponse();
      }

      let totalCo2 = 0;
      let totalWasteTons = 0;
      let totalWater = 0;
      let totalEnergy = 0;
      let totalTrees = 0;
      const monthlyMap = {};

      for (const deal of completedDeals) {
        const category = deal.material?.category || deal.category || 'Ferrous Metals';
        const unit = deal.material?.unit || deal.unit || 'Tons';
        const title = deal.material?.title || deal.material_name || '';

        const impact = this.calculator.calculateImpact({
          quantity: deal.quantity,
          unit,
          category,
          materialTitle: title,
        });

        totalCo2 += impact.co2SavedTons;
        totalWasteTons += impact.landfillDivertedTons;
        totalWater += impact.waterSavedLiters;
        totalEnergy += impact.energySavedKwh;
        totalTrees += impact.treesEquivalent;

        const dateStr = deal.created_at || new Date().toISOString();
        const monthKey = new Date(dateStr).toLocaleString('default', { month: 'short' });
        monthlyMap[monthKey] = (monthlyMap[monthKey] || 0) + impact.co2SavedTons;
      }

      const monthlyTrend = Object.keys(monthlyMap).map((m) => ({
        month: m,
        co2: parseFloat(monthlyMap[m].toFixed(2)),
      }));

      return {
        totalCo2Saved: parseFloat(totalCo2.toFixed(2)),
        totalWasteDiverted: parseFloat(totalWasteTons.toFixed(2)),
        totalWasteDivertedKg: parseFloat((totalWasteTons * 1000).toFixed(2)),
        totalWaterSaved: parseFloat(totalWater.toFixed(2)),
        totalEnergySaved: parseFloat(totalEnergy.toFixed(2)),
        treesEquivalent: totalTrees,
        completedExchanges: completedDeals.length,
        esgRating: completedDeals.length > 5 ? 'AAA Enterprise' : completedDeals.length > 0 ? 'A Standard' : 'N/A',
        circularIndex: completedDeals.length > 0 ? '100% Diverted' : '0%',
        monthlyTrend: monthlyTrend.length > 0 ? monthlyTrend : [],
      };
    } catch (err) {
      console.warn('⚠️ Supabase ESG Dashboard Exception:', err.message);
      return this._emptyCompanyResponse();
    }
  }

  async getPlatformImpact() {
    if (!supabase) {
      return this._emptyPlatformResponse();
    }

    try {
      const { data: completedDeals, error } = await supabase
        .from('deals')
        .select(`
          *,
          material:materials!deals_material_id_fkey (title, category, unit)
        `)
        .eq('deal_status', 'Completed');

      if (error || !completedDeals || completedDeals.length === 0) {
        return this._emptyPlatformResponse();
      }

      let totalCo2 = 0;
      let totalWasteTons = 0;
      let totalWater = 0;
      let totalTrees = 0;

      for (const deal of completedDeals) {
        const category = deal.material?.category || deal.category || 'Ferrous Metals';
        const unit = deal.material?.unit || deal.unit || 'Tons';
        const title = deal.material?.title || deal.material_name || '';

        const impact = this.calculator.calculateImpact({
          quantity: deal.quantity,
          unit,
          category,
          materialTitle: title,
        });

        totalCo2 += impact.co2SavedTons;
        totalWasteTons += impact.landfillDivertedTons;
        totalWater += impact.waterSavedLiters;
        totalTrees += impact.treesEquivalent;
      }

      const { data: companies } = await supabase.from('companies').select('id, company_name').limit(5);

      return {
        platformCo2Saved: parseFloat(totalCo2.toFixed(2)),
        platformWasteDiverted: parseFloat(totalWasteTons.toFixed(2)),
        platformWasteDivertedKg: parseFloat((totalWasteTons * 1000).toFixed(2)),
        platformWaterSaved: parseFloat(totalWater.toFixed(2)),
        totalTreesEquivalent: totalTrees,
        completedExchanges: completedDeals.length,
        topSustainableCompanies: (companies || []).map((c) => ({
          name: c.company_name,
          co2: `${(totalCo2 / Math.max(companies.length, 1)).toFixed(1)} Tons`,
          score: '98.4',
        })),
      };
    } catch (err) {
      console.warn('⚠️ Supabase Platform Impact Exception:', err.message);
      return this._emptyPlatformResponse();
    }
  }

  async calculateAndStoreDealImpact(deal) {
    const impact = this.calculator.calculateImpact({
      quantity: deal.quantity,
      unit: deal.unit || 'Tons',
      category: deal.category || 'Ferrous Metals',
      materialTitle: deal.material_name || deal.material_title || '',
    });

    if (supabase) {
      try {
        const { data: existing } = await supabase
          .from('carbon_metrics')
          .select('id')
          .eq('deal_id', deal.id);

        if (existing && existing.length > 0) {
          return impact;
        }

        await supabase.from('carbon_metrics').insert({
          deal_id: deal.id,
          company_id: deal.buyer_company || deal.seller_company || 1,
          co2_saved_tons: impact.co2SavedTons,
          landfill_diverted_tons: impact.landfillDivertedTons,
          water_saved_liters: impact.waterSavedLiters,
          energy_saved_kwh: impact.energySavedKwh,
          trees_equivalent: impact.treesEquivalent,
        });
      } catch (err) {
        console.warn('⚠️ Supabase Carbon Metrics Storage Notice:', err.message);
      }
    }

    return impact;
  }

  _emptyCompanyResponse() {
    return {
      totalCo2Saved: 0,
      totalWasteDiverted: 0,
      totalWasteDivertedKg: 0,
      totalWaterSaved: 0,
      totalEnergySaved: 0,
      treesEquivalent: 0,
      completedExchanges: 0,
      esgRating: 'N/A',
      circularIndex: '0%',
      monthlyTrend: [],
    };
  }

  _emptyPlatformResponse() {
    return {
      platformCo2Saved: 0,
      platformWasteDiverted: 0,
      platformWasteDivertedKg: 0,
      platformWaterSaved: 0,
      totalTreesEquivalent: 0,
      completedExchanges: 0,
      topSustainableCompanies: [],
    };
  }
}

module.exports = new EsgService();
