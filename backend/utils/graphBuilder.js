const { getNeo4jDriver } = require('../config/neo4j');

class GraphBuilder {
  async runCypher(query, params = {}) {
    const driver = getNeo4jDriver();
    if (!driver) return null;

    const session = driver.session();
    try {
      const result = await session.run(query, params);
      return result;
    } catch (err) {
      console.warn('⚠️ Neo4j Cypher Execution Notice:', err.message);
      return null;
    } finally {
      await session.close();
    }
  }

  async createCompanyNode(company) {
    const cypher = `
      MERGE (c:Company {id: $id})
      SET c.name = $name,
          c.type = $type,
          c.city = $city,
          c.industry = $industry,
          c.updatedAt = datetime()
      RETURN c;
    `;
    return await this.runCypher(cypher, {
      id: company.id.toString(),
      name: company.company_name || company.name || 'Enterprise Corp',
      type: company.company_type || 'Manufacturer',
      city: company.city || 'Hyderabad',
      industry: company.industry || 'Manufacturing',
    });
  }

  async createMaterialNode(material) {
    const cypher = `
      MERGE (m:Material {id: $id})
      SET m.title = $title,
          m.category = $category,
          m.quantity = $quantity,
          m.city = $city,
          m.updatedAt = datetime()
      WITH m
      MERGE (cat:Category {name: $category})
      MERGE (m)-[:BELONGS_TO]->(cat)
      WITH m
      MERGE (loc:Location {city: $city})
      MERGE (m)-[:LOCATED_IN]->(loc)
      WITH m
      MERGE (ind:Industry {name: $industry})
      MERGE (m)-[:REUSED_BY]->(ind)
      WITH m
      MATCH (c:Company {id: $companyId})
      MERGE (c)-[:SELLS]->(m)
      RETURN m;
    `;
    return await this.runCypher(cypher, {
      id: material.id.toString(),
      title: material.title || material.name || 'Industrial Material',
      category: material.category || 'Metal Scrap',
      quantity: parseFloat(material.quantity || 100),
      city: material.city || 'Hyderabad',
      industry: material.industry || 'Recycling',
      companyId: (material.company_id || 1).toString(),
    });
  }

  async createBuyerRequirementNode(requirement) {
    const cypher = `
      MATCH (b:Company {id: $buyerCompanyId})
      MERGE (m:MaterialRequirement {id: $id})
      SET m.title = $title,
          m.category = $category,
          m.requestedQuantity = $quantity,
          m.city = $city,
          m.updatedAt = datetime()
      MERGE (b)-[r:NEEDS]->(m)
      SET r.createdAt = datetime()
      RETURN r;
    `;
    return await this.runCypher(cypher, {
      id: requirement.id.toString(),
      title: requirement.title || requirement.materialName || 'Requirement',
      category: requirement.category || 'Plastics',
      quantity: parseFloat(requirement.requested_quantity || requirement.requiredQuantity || 10),
      city: requirement.city || requirement.preferredLocation || 'Hyderabad',
      buyerCompanyId: (requirement.buyer_company_id || requirement.buyer_id || 1).toString(),
    });
  }

  async createBuyerRequestRelationship(buyerId, materialId) {
    const cypher = `
      MATCH (b:Company {id: $buyerId})
      MATCH (m:Material {id: $materialId})
      MERGE (b)-[r:REQUESTS]->(m)
      SET r.createdAt = datetime()
      RETURN r;
    `;
    return await this.runCypher(cypher, {
      buyerId: buyerId.toString(),
      materialId: materialId.toString(),
    });
  }

  async createDealCompletedRelationship(buyerCompanyId, sellerCompanyId, materialId) {
    const cypher = `
      MATCH (b:Company {id: $buyerCompanyId})
      MATCH (s:Company {id: $sellerCompanyId})
      MATCH (m:Material {id: $materialId})
      MERGE (b)-[r:PURCHASED]->(m)
      MERGE (b)-[m:MATCHED_WITH]-(s)
      SET r.completedAt = datetime()
      RETURN r;
    `;
    return await this.runCypher(cypher, {
      buyerCompanyId: buyerCompanyId.toString(),
      sellerCompanyId: sellerCompanyId.toString(),
      materialId: materialId.toString(),
    });
  }

  async getCandidateMaterialIds(category, city) {
    const cypher = `
      MATCH (m:Material)
      WHERE m.category = $category OR m.city = $city
      RETURN m.id AS materialId LIMIT 50;
    `;
    const res = await this.runCypher(cypher, {
      category: category || '',
      city: city || '',
    });
    if (!res || !res.records) return [];
    return res.records.map((r) => r.get('materialId'));
  }
}

module.exports = new GraphBuilder();
