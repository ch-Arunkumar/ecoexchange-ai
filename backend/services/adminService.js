const { supabase } = require('../config/postgres');
const esgService = require('./esgService');
const graphService = require('./graphService');
const predictionEngine = require('./predictionEngine');

class AdminService {
  async getPlatformStats() {
    if (!supabase) {
      return {
        totalUsers: 0,
        manufacturers: 0,
        buyers: 0,
        activeMaterials: 0,
        activeRequests: 0,
        activeDeals: 0,
        completedDeals: 0,
        materialReusedTons: 0,
        estimatedCarbonSavedTons: 0,
      };
    }

    try {
      const [usersRes, materialsRes, requestsRes, dealsRes, sustainability] = await Promise.all([
        supabase.from('users').select('id, is_active, role_id, roles!users_role_id_fkey(name)'),
        supabase.from('materials').select('id, status'),
        supabase.from('buyer_requests').select('id, status'),
        supabase.from('deals').select('id, deal_status, quantity'),
        esgService.getPlatformImpact(),
      ]);

      const users = usersRes.data || [];
      const materials = materialsRes.data || [];
      const requests = requestsRes.data || [];
      const deals = dealsRes.data || [];

      const totalUsers = users.length;
      const manufacturers = users.filter((u) => u.roles?.name === 'Manufacturer' || u.role_id === 1).length;
      const buyers = users.filter((u) => u.roles?.name === 'Buyer' || u.role_id === 2).length;
      const activeMaterials = materials.filter((m) => m.status === 'Available' || m.status === 'Active').length;
      const activeRequests = requests.filter((r) => r.status === 'Pending').length;
      const activeDeals = deals.filter((d) => d.deal_status === 'Active' || d.deal_status === 'Accepted' || d.deal_status === 'Ready for Pickup').length;
      const completedDeals = deals.filter((d) => d.deal_status === 'Completed').length;

      const completedDealRecords = deals.filter((d) => d.deal_status === 'Completed');
      const materialReusedTons = completedDealRecords.reduce((sum, d) => sum + (parseFloat(d.quantity) || 0), 0);

      return {
        totalUsers,
        manufacturers,
        buyers,
        activeMaterials,
        activeRequests,
        activeDeals,
        completedDeals,
        materialReusedTons: parseFloat(materialReusedTons.toFixed(2)),
        estimatedCarbonSavedTons: sustainability.platformCo2Saved || 0,
      };
    } catch (err) {
      console.warn('⚠️ Admin getPlatformStats Exception:', err.message);
      return {
        totalUsers: 0,
        manufacturers: 0,
        buyers: 0,
        activeMaterials: 0,
        activeRequests: 0,
        activeDeals: 0,
        completedDeals: 0,
        materialReusedTons: 0,
        estimatedCarbonSavedTons: 0,
      };
    }
  }

  async getUsers(search = '') {
    if (!supabase) return [];

    try {
      let query = supabase
        .from('users')
        .select(`
          id, uuid, full_name, email, phone, is_verified, is_active, created_at,
          role:roles!users_role_id_fkey (name),
          company:companies!users_company_id_fkey (company_name)
        `)
        .order('created_at', { ascending: false });

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%`);
      }

      const { data: users, error } = await query;
      if (error || !users) return [];

      return users.map(({ role, company, password_hash, token, ...rest }) => ({
        ...rest,
        role: role?.name || 'Manufacturer',
        company_name: company?.company_name || 'Individual',
        status: rest.is_active !== false ? 'Active' : 'Suspended',
      }));
    } catch (err) {
      return [];
    }
  }

  async updateUserStatus(userId, isActive) {
    if (!supabase) throw new Error('Database disconnected');

    const { data: updated, error } = await supabase
      .from('users')
      .update({ is_active: isActive })
      .eq('id', userId)
      .select('id, full_name, email, is_active')
      .single();

    if (error) throw error;
    return updated;
  }

  async getMaterials() {
    if (!supabase) return [];

    try {
      const { data: materials, error } = await supabase
        .from('materials')
        .select(`
          *,
          company:companies!materials_company_id_fkey (company_name)
        `)
        .order('created_at', { ascending: false });

      if (error || !materials) return [];

      return materials.map(({ company, ...rest }) => ({
        ...rest,
        company_name: company?.company_name || 'Manufacturer',
      }));
    } catch (err) {
      return [];
    }
  }

  async updateMaterialStatus(materialId, status) {
    if (!supabase) throw new Error('Database disconnected');

    const { data: updated, error } = await supabase
      .from('materials')
      .update({ status })
      .eq('id', materialId)
      .select('*')
      .single();

    if (error) throw error;
    return updated;
  }

  async getRequests() {
    if (!supabase) return [];

    try {
      const { data: requests, error } = await supabase
        .from('buyer_requests')
        .select(`
          *,
          material:materials!buyer_requests_material_id_fkey (title),
          buyer_comp:companies!buyer_requests_buyer_company_id_fkey (company_name)
        `)
        .order('created_at', { ascending: false });

      if (error || !requests) return [];

      return requests.map(({ material, buyer_comp, ...rest }) => ({
        ...rest,
        material_title: material?.title || 'Material',
        buyer_company_name: buyer_comp?.company_name || 'Buyer Company',
      }));
    } catch (err) {
      return [];
    }
  }

  async getDeals() {
    if (!supabase) return [];

    try {
      const { data: deals, error } = await supabase
        .from('deals')
        .select(`
          *,
          material:materials!deals_material_id_fkey (title),
          buyer_comp:companies!deals_buyer_company_fkey (company_name),
          seller_comp:companies!deals_seller_company_fkey (company_name)
        `)
        .order('created_at', { ascending: false });

      if (error || !deals) return [];

      return deals.map(({ material, buyer_comp, seller_comp, ...rest }) => ({
        ...rest,
        material_title: material?.title || 'Material',
        buyer_company_name: buyer_comp?.company_name || 'Buyer Company',
        seller_company_name: seller_comp?.company_name || 'Seller Company',
      }));
    } catch (err) {
      return [];
    }
  }

  async getAiTelemetryData() {
    if (!supabase) {
      return {
        summary: {
          matchingRequestsProcessed: 0,
          successfulMatches: 0,
          failedMatches: 0,
          pendingMatches: 0,
          averageCompatibilityScore: 0,
          totalMaterials: 0,
          activeMaterials: 0,
          registeredCompanies: 0,
          activeDeals: 0,
          completedDeals: 0,
          totalCarbonAvoided: 0,
          totalVolumeDiverted: 0,
          totalEscrowVolume: 0,
        },
        graphActivity: {
          status: 'idle',
          totalNodes: 0,
          totalRelationships: 0,
          connectedCompanies: 0,
          materialCategories: 0,
          industryConnections: 0,
          nodes: [],
          links: [],
        },
        spatialActivity: {
          geoLocatedEntities: 0,
          coverageCities: [],
        },
        materials: [],
        companies: [],
        deals: [],
        buyerRequests: [],
        recentEvents: [],
      };
    }

    try {
      const [
        requestsRes,
        materialsRes,
        dealsRes,
        companiesRes,
        logsRes,
        graphRes,
      ] = await Promise.allSettled([
        supabase
          .from('buyer_requests')
          .select('*, material:materials!buyer_requests_material_id_fkey(title), buyer_company:companies!buyer_requests_buyer_company_id_fkey(company_name, city)')
          .order('created_at', { ascending: false }),
        supabase
          .from('materials')
          .select('*, company:companies!materials_company_id_fkey(company_name, city, latitude, longitude)')
          .order('created_at', { ascending: false }),
        supabase
          .from('deals')
          .select('*, material:materials!deals_material_id_fkey(title), buyer_comp:companies!deals_buyer_company_fkey(company_name), seller_comp:companies!deals_seller_company_fkey(company_name)')
          .order('created_at', { ascending: false }),
        supabase
          .from('companies')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('activity_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20),
        graphService.getFullNetwork(),
      ]);

      const rawRequests = requestsRes.status === 'fulfilled' ? (requestsRes.value.data || []) : [];
      const rawMaterials = materialsRes.status === 'fulfilled' ? (materialsRes.value.data || []) : [];
      const rawDeals = dealsRes.status === 'fulfilled' ? (dealsRes.value.data || []) : [];
      const rawCompanies = companiesRes.status === 'fulfilled' ? (companiesRes.value.data || []) : [];
      const rawLogs = logsRes.status === 'fulfilled' ? (logsRes.value.data || []) : [];
      const graphData = graphRes.status === 'fulfilled' ? (graphRes.value || {}) : {};

      const matchingRequestsProcessed = rawRequests.length;
      const successfulMatches = rawRequests.filter((r) => ['Accepted', 'Approved', 'Fulfilled', 'Completed'].includes(r.status)).length;
      const failedMatches = rawRequests.filter((r) => ['Rejected', 'Cancelled', 'Declined'].includes(r.status)).length;
      const pendingMatches = rawRequests.filter((r) => r.status === 'Pending').length;

      // Compute average compatibility score from real requests and materials if any
      let avgCompatibilityScore = 0;
      if (rawRequests.length > 0 && rawMaterials.length > 0) {
        let scoreSum = 0;
        let scoreCount = 0;
        for (const req of rawRequests.slice(0, 10)) {
          for (const mat of rawMaterials.slice(0, 5)) {
            try {
              const res = await predictionEngine.scoreMatchAsync(mat, req);
              if (res && typeof res.overallScore === 'number') {
                scoreSum += res.overallScore;
                scoreCount++;
              }
            } catch (scoreErr) {
              // Ignore single score calculation error
            }
          }
        }
        if (scoreCount > 0) {
          avgCompatibilityScore = parseFloat((scoreSum / scoreCount).toFixed(1));
        }
      }

      const activeMaterials = rawMaterials.filter((m) => m.status === 'Active' || m.status === 'Available').length;
      const activeDeals = rawDeals.filter((d) => !['Completed', 'Delivered', 'Cancelled'].includes(d.deal_status)).length;
      const completedDeals = rawDeals.filter((d) => ['Completed', 'Delivered'].includes(d.deal_status)).length;

      const totalCarbonAvoided = rawMaterials.reduce((acc, m) => acc + (parseFloat(m.carbon_saving) || (parseFloat(m.quantity || 0) * 1.8)), 0);
      const totalVolumeDiverted = rawMaterials.reduce((acc, m) => acc + parseFloat(m.quantity || 0), 0);
      const totalEscrowVolume = rawDeals.reduce((acc, d) => acc + parseFloat(d.total_amount || d.subtotal || 0), 0);

      // Geo-located entities & cities
      const geoEntities = rawCompanies.filter((c) => c.latitude && c.longitude).length;
      const citiesSet = new Set([
        ...rawCompanies.map((c) => c.city).filter(Boolean),
        ...rawMaterials.map((m) => m.company?.city || m.city).filter(Boolean),
      ]);
      const coverageCities = Array.from(citiesSet);

      // Compile real AI & system events
      const events = [];
      rawRequests.slice(0, 10).forEach((r) => {
        events.push({
          id: `req-${r.id}`,
          type: 'MATCH_REQUEST',
          title: `Match Evaluation: ${r.title || 'Material Requirement'}`,
          description: `Requirement #${r.id} (${r.requested_quantity || 0} Tons) analyzed by Neural Matching Engine`,
          status: r.status,
          timestamp: r.created_at || new Date().toISOString(),
        });
      });

      rawDeals.slice(0, 5).forEach((d) => {
        events.push({
          id: `deal-${d.id}`,
          type: 'CIRCULAR_DEAL',
          title: `Escrow Deal #${d.deal_number || d.id}`,
          description: `Circular trade closed for ${d.quantity} Tons — Status: ${d.deal_status}`,
          status: d.deal_status,
          timestamp: d.created_at || new Date().toISOString(),
        });
      });

      rawLogs.slice(0, 10).forEach((l) => {
        events.push({
          id: `log-${l.id}`,
          type: 'ACTIVITY_LOG',
          title: l.action || 'System Action',
          description: `User #${l.user_id || 'System'} executed action: ${l.action}`,
          status: 'Recorded',
          timestamp: l.created_at || new Date().toISOString(),
        });
      });

      events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      return {
        summary: {
          matchingRequestsProcessed,
          successfulMatches,
          failedMatches,
          pendingMatches,
          averageCompatibilityScore: avgCompatibilityScore,
          totalMaterials: rawMaterials.length,
          activeMaterials,
          registeredCompanies: rawCompanies.length,
          activeDeals,
          completedDeals,
          totalCarbonAvoided: parseFloat(totalCarbonAvoided.toFixed(1)),
          totalVolumeDiverted: parseFloat(totalVolumeDiverted.toFixed(1)),
          totalEscrowVolume: parseFloat(totalEscrowVolume.toFixed(2)),
        },
        graphActivity: {
          status: graphData.stats ? 'connected' : 'idle',
          totalNodes: graphData.stats?.totalNodes || 0,
          totalRelationships: graphData.stats?.totalRelationships || 0,
          connectedCompanies: graphData.stats?.connectedCompanies || 0,
          materialCategories: graphData.stats?.materialCategories || 0,
          industryConnections: graphData.stats?.industryConnections || 0,
          nodes: graphData.nodes || [],
          links: graphData.links || [],
        },
        spatialActivity: {
          geoLocatedEntities: geoEntities,
          coverageCities,
        },
        materials: rawMaterials.map(({ company, ...m }) => ({
          ...m,
          company_name: company?.company_name || 'Manufacturer',
          city: company?.city || m.city || 'India',
        })),
        companies: rawCompanies,
        deals: rawDeals.map(({ material, buyer_comp, seller_comp, ...d }) => ({
          ...d,
          material_title: material?.title || 'Material',
          buyer_company_name: buyer_comp?.company_name || 'Buyer Company',
          seller_company_name: seller_comp?.company_name || 'Seller Company',
        })),
        buyerRequests: rawRequests.map(({ material, buyer_company, ...r }) => ({
          ...r,
          material_title: material?.title || r.title || 'Requirement',
          buyer_company_name: buyer_company?.company_name || 'Buyer',
        })),
        recentEvents: events.slice(0, 15),
      };
    } catch (err) {
      console.warn('⚠️ Admin getAiTelemetryData Exception:', err.message);
      throw err;
    }
  }
}

module.exports = new AdminService();
