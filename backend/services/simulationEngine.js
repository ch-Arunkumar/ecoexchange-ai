const { supabase } = require('../config/postgres');

class SimulationEngine {
  async runSimulation(scenario) {
    let baseWaste = 0;
    let baseCarbon = 0;
    let baseRevenue = 0;

    let companyNames = ['Manufacturer Processing Plant', 'Logistics Transit Yard', 'Recycling & Remanufacturing Facility'];

    if (supabase) {
      try {
        const [materialsRes, compsRes] = await Promise.all([
          supabase.from('materials').select('quantity, price, carbon_saving'),
          supabase.from('companies').select('company_name').limit(3),
        ]);

        const materials = materialsRes.data || [];
        const comps = compsRes.data || [];

        baseWaste = materials.reduce((acc, m) => acc + (parseFloat(m.quantity) || 0), 0);
        baseRevenue = materials.reduce((acc, m) => acc + ((parseFloat(m.quantity) || 0) * (parseFloat(m.price) || 0)), 0);
        baseCarbon = materials.reduce((acc, m) => acc + (parseFloat(m.carbon_saving || (m.quantity * 1.8)) || 0), 0);

        if (comps && comps.length >= 2) {
          companyNames = [comps[0].company_name, 'Regional Logistics Yard', comps[1].company_name];
        }
      } catch (err) {
        // ignore
      }
    }

    let efficiencyMultiplier = 1.0;
    if (scenario === 'high_demand') efficiencyMultiplier = 1.25;
    if (scenario === 'factory_shutdown') efficiencyMultiplier = 0.8;
    if (scenario === 'ai_optimized') efficiencyMultiplier = 1.38;

    const simulatedWasteReused = Math.round(baseWaste * efficiencyMultiplier);
    const simulatedCarbonSaved = Math.round(baseCarbon * efficiencyMultiplier);
    const simulatedRevenue = Math.round(baseRevenue * efficiencyMultiplier);

    return {
      scenario: scenario || 'ai_optimized',
      baseline: {
        wasteReusedTons: Math.round(baseWaste),
        carbonSavedTons: Math.round(baseCarbon),
        revenue: baseRevenue > 0 ? `₹${Math.round(baseRevenue).toLocaleString()}` : '₹0',
        networkEfficiency: baseWaste > 0 ? '72.4%' : '0%',
      },
      simulated: {
        wasteReusedTons: simulatedWasteReused,
        carbonSavedTons: simulatedCarbonSaved,
        revenue: simulatedRevenue > 0 ? `₹${simulatedRevenue.toLocaleString()}` : '₹0',
        networkEfficiency: baseWaste > 0 ? `${(72.4 * efficiencyMultiplier).toFixed(1)}%` : '0%',
        improvementPercentage: baseWaste > 0 ? `+${Math.round((efficiencyMultiplier - 1) * 100)}%` : '0%',
      },
      nodes: [
        { id: 'fact-1', name: companyNames[0], type: 'Factory', status: baseWaste > 0 ? 'Optimal' : 'Idle' },
        { id: 'wh-1', name: companyNames[1], type: 'Warehouse', capacity: baseWaste > 0 ? 'Active' : 'Empty' },
        { id: 'buy-1', name: companyNames[2], type: 'Buyer Facility', status: baseWaste > 0 ? 'Receiving' : 'Awaiting Orders' },
      ],
      flowRate: baseWaste > 0 ? `${(baseWaste / 30).toFixed(1)} Tons / Day` : '0 Tons / Day',
    };
  }
}

module.exports = new SimulationEngine();
