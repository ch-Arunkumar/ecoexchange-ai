module.exports = {
  // Transparent Weighted Scoring Model Configuration (Total = 100% / 1.00)
  weights: {
    materialCompatibility: 0.40, // 40%
    quantityCompatibility: 0.15, // 15%
    qualityCompatibility: 0.15,  // 15%
    industryCompatibility: 0.10, // 10%
    graphRelationshipScore: 0.10,// 10%
    locationDistanceScore: 0.10, // 10%
  },

  // Distance Score Thresholds (in kilometers)
  distanceThresholdsKm: {
    local: 20,          // 100 score (<= 20 km)
    regional: 50,       // 90 score  (<= 50 km)
    intermediate: 150,  // 70 score  (<= 150 km)
    longDistance: 300,  // 50 score  (<= 300 km)
    farDistance: 500,   // 30 score  (> 300 km)
  },

  // Material Synonyms / Normalize Map for material compatibility check
  materialSynonyms: {
    copper: ['copper', 'cu', 'copper scrap', 'copper wire', 'wire scrap', 'heavy copper'],
    steel: ['steel', 'fe', 'steel scrap', 'scrap steel', 'iron scrap', 'ferrous metal', 'carbon steel'],
    aluminum: ['aluminum', 'aluminium', 'al', 'aluminum scrap', 'aluminium extrusions', 'recycled aluminum'],
    plastic: ['plastic', 'hdpe', 'pet', 'ldpe', 'pvc', 'polymer', 'regrind', 'polymers & synthetics'],
    rubber: ['rubber', 'tire scrap', 'crumb rubber', 'vulcanized rubber'],
  },

  // Coordinate map for Indian industrial hubs for offline/fallback Spatial Intelligence
  cityCoordinates: {
    hyderabad: { lat: 17.3850, lng: 78.4867 },
    secunderabad: { lat: 17.4399, lng: 78.4983 },
    bengaluru: { lat: 12.9716, lng: 77.5946 },
    bangalore: { lat: 12.9716, lng: 77.5946 },
    chennai: { lat: 13.0827, lng: 80.2707 },
    mumbai: { lat: 19.0760, lng: 72.8777 },
    pune: { lat: 18.5204, lng: 73.8567 },
    delhi: { lat: 28.6139, lng: 77.2090 },
    kolkata: { lat: 22.5726, lng: 88.3639 },
    ahmedabad: { lat: 23.0225, lng: 72.5714 },
    visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  },
};
