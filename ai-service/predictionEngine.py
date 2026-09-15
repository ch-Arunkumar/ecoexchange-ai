import json

class RuleBasedMatchingEngine:
    """
    Deterministic, feature-based explainable matching engine for EcoExchange AI.
    Calculates weighted matching scores based on real material & buyer requirements.
    
    System Label: Rule-Based Feature Weighting Engine (v1.0-Deterministic)
    """

    def calculate_distance(self, loc1, loc2):
        """Simple string/city match or distance fallback calculation."""
        if not loc1 or not loc2:
            return 50.0  # Regional default
        if loc1.strip().lower() == loc2.strip().lower():
            return 0.0  # Same city
        return 25.0  # Regional distance in km

    def score_match(self, material, buyer_requirement):
        reasons = []

        # 1. Material / Category Compatibility (Weight: 25%)
        mat_cat = str(material.get('category', '')).strip().lower()
        req_cat = str(buyer_requirement.get('category', '')).strip().lower()
        mat_title = str(material.get('title', '')).strip().lower()
        req_title = str(buyer_requirement.get('title', '')).strip().lower()

        if mat_cat and req_cat and mat_cat == req_cat:
            material_score = 100.0
            reasons.append(f"Exact category match: '{material.get('category')}'")
        elif mat_title in req_title or req_title in mat_title:
            material_score = 85.0
            reasons.append("High title keyword overlap in material specifications")
        else:
            material_score = 40.0
            reasons.append("Cross-category match requires verification")

        # 2. Quality Grade Compatibility (Weight: 20%)
        mat_grade = str(material.get('qualityGrade', material.get('quality_grade', 'Grade A'))).strip().lower()
        req_grade = str(buyer_requirement.get('qualityGrade', buyer_requirement.get('quality_grade', 'Grade A'))).strip().lower()

        if 'grade a' in mat_grade or 'high' in mat_grade or 'prime' in mat_grade:
            quality_score = 100.0
            reasons.append(f"High-purity grade material ({material.get('qualityGrade', 'Grade A')})")
        elif 'grade b' in mat_grade or 'medium' in mat_grade:
            quality_score = 75.0
            reasons.append("Standard industrial grade material")
        else:
            quality_score = 50.0
            reasons.append("Reprocessing required for target purity")

        # 3. Quantity Availability & Fulfillment (Weight: 20%)
        avail_qty = float(material.get('quantity', 0))
        req_qty = float(buyer_requirement.get('requestedQuantity', buyer_requirement.get('requested_quantity', 1)))

        if avail_qty >= req_qty:
            quantity_score = 100.0
            reasons.append(f"Full order quantity available ({avail_qty} / {req_qty} units)")
        elif avail_qty > 0:
            fill_pct = round((avail_qty / req_qty) * 100, 1)
            quantity_score = max(30.0, fill_pct)
            reasons.append(f"Partial order fulfillment possible ({fill_pct}% of requested quantity)")
        else:
            quantity_score = 0.0
            reasons.append("Out of stock")

        # 4. Budget & Price Compatibility (Weight: 15%)
        mat_price = float(material.get('price', 0))
        target_price = float(buyer_requirement.get('offerPrice', buyer_requirement.get('offer_price', buyer_requirement.get('targetPrice', 0))))

        if target_price <= 0 or mat_price <= 0:
            budget_score = 80.0
            reasons.append("Standard market list pricing applied")
        elif mat_price <= target_price:
            budget_score = 100.0
            reasons.append(f"List price (₹{mat_price:,}) within buyer target budget (₹{target_price:,})")
        else:
            overage_pct = ((mat_price - target_price) / target_price) * 100
            budget_score = max(20.0, 100.0 - (overage_pct * 1.5))
            reasons.append(f"List price exceeds offer by {round(overage_pct, 1)}%")

        # 5. Geographic Proximity (Weight: 10%)
        mat_loc = str(material.get('city', material.get('location', 'Hyderabad')))
        req_loc = str(buyer_requirement.get('city', buyer_requirement.get('location', 'Hyderabad')))
        distance_km = self.calculate_distance(mat_loc, req_loc)

        if distance_km == 0:
            location_score = 100.0
            reasons.append(f"Co-located in same industrial zone ({mat_loc})")
        elif distance_km <= 50:
            location_score = 85.0
            reasons.append(f"Regional proximity ({distance_km} km between {mat_loc} and {req_loc})")
        else:
            location_score = 50.0
            reasons.append(f"Inter-city transit required ({distance_km} km)")

        # 6. Carbon & Sustainability Impact (Weight: 10%)
        carbon_saved = float(material.get('carbonSaving', material.get('carbon_saving', avail_qty * 1.8)))
        if carbon_saved > 20:
            carbon_score = 100.0
            reasons.append(f"High carbon offset potential ({round(carbon_saved, 1)} Tons CO2e)")
        elif carbon_saved > 5:
            carbon_score = 80.0
            reasons.append(f"Moderate carbon offset potential ({round(carbon_saved, 1)} Tons CO2e)")
        else:
            carbon_score = 60.0
            reasons.append(f"Standard carbon reduction ({round(carbon_saved, 1)} Tons CO2e)")

        # Weighted Overall Calculation
        overall_score = (
            (material_score * 0.25) +
            (quality_score * 0.20) +
            (quantity_score * 0.20) +
            (budget_score * 0.15) +
            (location_score * 0.10) +
            (carbon_score * 0.10)
        )

        overall_score = round(overall_score, 1)

        return {
            'overallScore': overall_score,
            'materialScore': round(material_score, 1),
            'qualityScore': round(quality_score, 1),
            'quantityScore': round(quantity_score, 1),
            'budgetScore': round(budget_score, 1),
            'locationScore': round(location_score, 1),
            'carbonScore': round(carbon_score, 1),
            'reasons': reasons,
            'systemLabel': 'Rule-Based Feature Weighting Engine (v1.0-Deterministic)'
        }


if __name__ == '__main__':
    engine = RuleBasedMatchingEngine()
    
    # Test Scenario 1: High Match
    s1_mat = {'title': 'Heavy Steel Scrap Grade A', 'category': 'Ferrous Metals', 'quantity': 50, 'price': 32000, 'city': 'Hyderabad', 'qualityGrade': 'Grade A', 'carbonSaving': 90.0}
    s1_req = {'title': 'Steel Scrap Needed', 'category': 'Ferrous Metals', 'requestedQuantity': 15, 'offerPrice': 35000, 'city': 'Hyderabad', 'qualityGrade': 'Grade A'}
    res1 = engine.score_match(s1_mat, s1_req)
    print("--- SCENARIO 1: High Match ---")
    print(json.dumps(res1, indent=2))

    # Test Scenario 2: Moderate Match (Partial Qty & Distance)
    s2_mat = {'title': 'HDPE Plastic Regrind Batch', 'category': 'Plastics & Polymers', 'quantity': 5, 'price': 48000, 'city': 'Bengaluru', 'qualityGrade': 'Grade B', 'carbonSaving': 9.0}
    s2_req = {'title': 'HDPE Granules Required', 'category': 'Plastics & Polymers', 'requestedQuantity': 10, 'offerPrice': 45000, 'city': 'Hyderabad', 'qualityGrade': 'Grade A'}
    res2 = engine.score_match(s2_mat, s2_req)
    print("\n--- SCENARIO 2: Moderate Match ---")
    print(json.dumps(res2, indent=2))

    # Test Scenario 3: Low Match (Category & Budget Mismatch)
    s3_mat = {'title': 'Industrial Chemical Solvent Sludge', 'category': 'Chemicals & Sludge', 'quantity': 2, 'price': 85000, 'city': 'Ankleshwar', 'qualityGrade': 'Grade C', 'carbonSaving': 3.6}
    s3_req = {'title': 'Clean Scrap Metal', 'category': 'Ferrous Metals', 'requestedQuantity': 20, 'offerPrice': 30000, 'city': 'Chennai', 'qualityGrade': 'Grade A'}
    res3 = engine.score_match(s3_mat, s3_req)
    print("\n--- SCENARIO 3: Low Match ---")
    print(json.dumps(res3, indent=2))
