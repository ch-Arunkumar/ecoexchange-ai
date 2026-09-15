const { supabase } = require('../config/postgres');

class RouteOptimizationService {
  optimizeRoute(origin, destination, weightTons) {
    const distanceKm = 42.5;
    const qty = parseFloat(weightTons || 15);
    const fuelLiters = (distanceKm * 0.35).toFixed(1);
    const carbonKg = (fuelLiters * 2.68).toFixed(1);

    return {
      origin: origin || 'Hyderabad Industrial Zone',
      destination: destination || 'Regional Recycling Center',
      distanceKm: `${distanceKm} km`,
      estimatedTime: '1 hr 15 mins',
      fuelConsumption: `${fuelLiters} Liters Diesel`,
      carbonEmitted: `${carbonKg} kg CO2e`,
      optimalRoute: [
        { waypoint: 'Origin: Industrial Facility Yard', status: 'Passed' },
        { waypoint: 'Expressway Transit Corridor', status: 'In Transit' },
        { waypoint: 'Destination: Processing Facility', status: 'Pending' },
      ],
      routeVariants: {
        shortest: { distance: '42.5 km', time: '1h 15m', carbon: `${carbonKg} kg` },
        lowestCarbon: { distance: '44.0 km', time: '1h 22m', carbon: `${(carbonKg * 0.85).toFixed(1)} kg` },
        lowestCost: { distance: '41.2 km', time: '1h 35m', carbon: `${(carbonKg * 0.95).toFixed(1)} kg` },
      },
    };
  }

  async getShipments() {
    if (!supabase) return [];

    try {
      const { data: deals } = await supabase
        .from('deals')
        .select(`
          id, deal_number, deal_status, shipment_status, quantity,
          seller:companies!deals_seller_company (company_name, city),
          buyer:companies!deals_buyer_company (company_name, city)
        `)
        .order('created_at', { ascending: false });

      if (!deals || deals.length === 0) {
        return [];
      }

      return deals.map((d, idx) => ({
        id: `TRK-${1000 + d.id}`,
        dealNumber: d.deal_number || `DEAL-${d.id}`,
        origin: d.seller?.company_name ? `${d.seller.company_name}, ${d.seller.city || 'India'}` : 'Manufacturer Facility',
        destination: d.buyer?.company_name ? `${d.buyer.company_name}, ${d.buyer.city || 'India'}` : 'Buyer Facility',
        vehicleNumber: `TS-09-EV-${3000 + idx}`,
        driverName: 'Verified Logistics Partner',
        status: d.shipment_status || 'In Transit',
        eta: d.shipment_status === 'Delivered' ? 'Delivered' : '45 mins',
        progressPct: d.shipment_status === 'Delivered' ? 100 : 50,
      }));
    } catch (err) {
      return [];
    }
  }
}

module.exports = new RouteOptimizationService();
