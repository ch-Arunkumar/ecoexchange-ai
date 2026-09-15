const { supabase } = require('../config/postgres');

class AnalyticsService {
  async getPlatformKPIs() {
    if (!supabase) {
      return {
        totalUsers: 0, totalCompanies: 0, totalMaterials: 0,
        completedDeals: 0, platformRevenue: '₹0', aiMatchSuccessRate: 'N/A',
        carbonSavedTotal: '0 CO2e', activeIndustries: 0,
      };
    }

    try {
      const [usersRes, companiesRes, materialsRes, dealsRes, carbonRes] = await Promise.allSettled([
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('companies').select('id', { count: 'exact', head: true }),
        supabase.from('materials').select('id', { count: 'exact', head: true }),
        supabase.from('deals').select('id', { count: 'exact', head: true }),
        supabase.from('materials').select('carbon_saving'),
      ]);

      const totalUsers = usersRes.status === 'fulfilled' ? (usersRes.value.count || 0) : 0;
      const totalCompanies = companiesRes.status === 'fulfilled' ? (companiesRes.value.count || 0) : 0;
      const totalMaterials = materialsRes.status === 'fulfilled' ? (materialsRes.value.count || 0) : 0;
      const completedDeals = dealsRes.status === 'fulfilled' ? (dealsRes.value.count || 0) : 0;

      let totalCarbon = 0;
      if (carbonRes.status === 'fulfilled' && carbonRes.value.data) {
        totalCarbon = carbonRes.value.data.reduce((sum, m) => sum + (parseFloat(m.carbon_saving) || 0), 0);
      }

      // Compute revenue from deals
      let totalRevenue = 0;
      try {
        const { data: dealAmounts } = await supabase.from('deals').select('total_amount');
        if (dealAmounts) {
          totalRevenue = dealAmounts.reduce((sum, d) => sum + (parseFloat(d.total_amount) || 0), 0);
        }
      } catch (e) { /* ignore */ }

      // Count distinct industries
      let activeIndustries = 0;
      try {
        const { data: industries } = await supabase.from('companies').select('industry');
        if (industries) {
          activeIndustries = new Set(industries.map((c) => c.industry).filter(Boolean)).size;
        }
      } catch (e) { /* ignore */ }

      return {
        totalUsers,
        totalCompanies,
        totalMaterials,
        completedDeals,
        platformRevenue: totalRevenue > 0 ? `₹${totalRevenue.toLocaleString('en-IN')}` : '₹0',
        aiMatchSuccessRate: 'N/A',
        carbonSavedTotal: `${totalCarbon.toFixed(1)} CO2e`,
        activeIndustries,
      };
    } catch (err) {
      console.warn('⚠️ Analytics KPI fetch error:', err.message);
      return {
        totalUsers: 0, totalCompanies: 0, totalMaterials: 0,
        completedDeals: 0, platformRevenue: '₹0', aiMatchSuccessRate: 'N/A',
        carbonSavedTotal: '0 CO2e', activeIndustries: 0,
      };
    }
  }

  async getCompanyAnalytics(companyId) {
    if (!supabase) {
      return { companyId, companyName: '', monthlyListings: 0, completedDeals: 0, totalRevenue: '₹0', carbonSaved: '0 Tons' };
    }

    try {
      const [companyRes, materialsRes, dealsRes] = await Promise.allSettled([
        supabase.from('companies').select('company_name').eq('id', companyId).single(),
        supabase.from('materials').select('id, carbon_saving').eq('company_id', companyId),
        supabase.from('deals').select('total_amount').or(`buyer_company.eq.${companyId},seller_company.eq.${companyId}`),
      ]);

      const companyName = companyRes.status === 'fulfilled' ? (companyRes.value.data?.company_name || '') : '';
      const materials = materialsRes.status === 'fulfilled' ? (materialsRes.value.data || []) : [];
      const deals = dealsRes.status === 'fulfilled' ? (dealsRes.value.data || []) : [];

      const totalCarbon = materials.reduce((sum, m) => sum + (parseFloat(m.carbon_saving) || 0), 0);
      const totalRevenue = deals.reduce((sum, d) => sum + (parseFloat(d.total_amount) || 0), 0);

      return {
        companyId,
        companyName,
        monthlyListings: materials.length,
        completedDeals: deals.length,
        totalRevenue: totalRevenue > 0 ? `₹${totalRevenue.toLocaleString('en-IN')}` : '₹0',
        carbonSaved: `${totalCarbon.toFixed(1)} Tons`,
      };
    } catch (err) {
      return { companyId, companyName: '', monthlyListings: 0, completedDeals: 0, totalRevenue: '₹0', carbonSaved: '0 Tons' };
    }
  }

  async getDashboardSummary(user) {
    if (!supabase) {
      return {
        availableFeedstock: 0,
        activeRequests: 0,
        activeDeals: 0,
        carbonContribution: '0 Tons CO2e',
      };
    }

    try {
      const companyId = user.company_id || user.companyId;
      const userId = user.id;
      const role = (user.role || '').toLowerCase();

      let availableFeedstock = 0;
      let activeRequests = 0;
      let activeDeals = 0;
      let carbonSaved = 0;

      if (role === 'buyer') {
        // Buyer summary:
        // 1. Available feedstock in marketplace
        const { count: mCount } = await supabase
          .from('materials')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'Active');
        availableFeedstock = mCount || 0;

        // 2. Active requests from this buyer
        const { data: bReqs } = await supabase
          .from('buyer_requests')
          .select('id, status')
          .eq('buyer_id', userId);
        activeRequests = (bReqs || []).filter((r) => r.status === 'Pending').length;

        // 3. Active deals for this buyer directly from deals table
        const { data: bDeals } = await supabase
          .from('deals')
          .select('id, deal_status, quantity, carbon_saved')
          .or(`buyer_id.eq.${userId},buyer_company.eq.${companyId || 0}`);
        
        const validDeals = bDeals || [];
        activeDeals = validDeals.filter((d) => !['Completed', 'Delivered', 'Cancelled', 'COMPLETED', 'CANCELLED'].includes(d.deal_status)).length;

        // 4. Completed deals carbon
        const compDeals = validDeals.filter((d) => ['Completed', 'Delivered', 'COMPLETED'].includes(d.deal_status));
        carbonSaved = compDeals.reduce((acc, d) => acc + (parseFloat(d.carbon_saved || (d.quantity * 1.8))), 0);
      } else {
        // Manufacturer summary:
        // 1. Available Feedstock (Listings created by this manufacturer's company)
        if (companyId) {
          const { count: matCount } = await supabase
            .from('materials')
            .select('id', { count: 'exact', head: true })
            .eq('company_id', companyId);
          availableFeedstock = matCount || 0;
        }

        // 2. Active Requests
        const { data: mfgReqs } = await supabase
          .from('buyer_requests')
          .select('id, status, requested_quantity, manufacturer_id');

        const ownReqs = (mfgReqs || []).filter((r) => r.manufacturer_id === userId);
        activeRequests = ownReqs.filter((r) => r.status === 'Pending').length;

        // 3. Active Deals directly from deals table
        const { data: mDeals } = await supabase
          .from('deals')
          .select('id, deal_status, quantity, carbon_saved')
          .or(`seller_company.eq.${companyId || 0}`);

        const validDeals = mDeals || [];
        activeDeals = validDeals.filter((d) => !['Completed', 'Delivered', 'Cancelled', 'COMPLETED', 'CANCELLED'].includes(d.deal_status)).length;

        // 4. Carbon Contribution from completed deals
        const compDeals = validDeals.filter((d) => ['Completed', 'Delivered', 'COMPLETED'].includes(d.deal_status));
        carbonSaved = compDeals.reduce((acc, d) => acc + (parseFloat(d.carbon_saved || (d.quantity * 1.8))), 0);
      }

      return {
        availableFeedstock,
        activeRequests,
        activeDeals,
        carbonContribution: carbonSaved > 0 ? `${carbonSaved.toFixed(1)} Tons CO2e` : '0 Tons CO2e',
      };
    } catch (err) {
      console.warn('⚠️ Dashboard summary calculation warning:', err.message);
      return {
        availableFeedstock: 0,
        activeRequests: 0,
        activeDeals: 0,
        carbonContribution: '0 Tons CO2e',
      };
    }
  }

  async getForecasts() {
    // Forecasting is not yet backed by real ML — return structural placeholder without fake numbers
    return {
      materialDemandTrend: 'Forecast data not yet available',
      topGrowthCategory: 'N/A',
      predictedRevenueNextQuarter: 'N/A',
      predictedCarbonSavings: 'N/A',
      regionalHotspots: [],
    };
  }
}

module.exports = new AnalyticsService();
