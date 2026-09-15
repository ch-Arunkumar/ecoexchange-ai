const graphBuilder = require('../utils/graphBuilder');
const { supabase } = require('../config/postgres');

class GraphService {
  async getDynamicGraphFromDB() {
    if (!supabase) {
      return {
        nodes: [],
        links: [],
        stats: {
          totalNodes: 0,
          totalRelationships: 0,
          connectedCompanies: 0,
          materialCategories: 0,
          industryConnections: 0,
        },
      };
    }

    try {
      const [companiesRes, materialsRes, categoriesRes] = await Promise.all([
        supabase.from('companies').select('id, company_name, industry, city'),
        supabase.from('materials').select('id, title, category, company_id, carbon_saving'),
        supabase.from('categories').select('id, name'),
      ]);

      const companies = companiesRes.data || [];
      const materials = materialsRes.data || [];
      const categories = categoriesRes.data || [];

      const nodes = [];
      const links = [];

      // Add Company Nodes
      companies.forEach((c) => {
        nodes.push({
          id: `comp-${c.id}`,
          label: c.company_name,
          type: 'Company',
          category: c.industry || 'Company',
          color: '#3b82f6',
          details: `${c.industry || 'Industrial Unit'} in ${c.city || 'India'}`,
        });
      });

      // Add Category Nodes
      categories.forEach((cat) => {
        nodes.push({
          id: `cat-${cat.id}`,
          label: cat.name,
          type: 'Category',
          category: 'Category',
          color: '#f97316',
          details: `Material Category: ${cat.name}`,
        });
      });

      // Add Material Nodes & Links
      materials.forEach((m) => {
        nodes.push({
          id: `mat-${m.id}`,
          label: m.title,
          type: 'Material',
          category: m.category || 'Material',
          color: '#10b981',
          details: `Listed Waste Material (${m.carbon_saving || 0} Tons CO2e saved)`,
        });

        if (m.company_id) {
          links.push({
            source: `comp-${m.company_id}`,
            target: `mat-${m.id}`,
            label: 'SUPPLIES',
            color: '#10b981',
          });
        }

        const matchedCat = categories.find((cat) => cat.name === m.category);
        if (matchedCat) {
          links.push({
            source: `mat-${m.id}`,
            target: `cat-${matchedCat.id}`,
            label: 'BELONGS_TO',
            color: '#f97316',
          });
        }
      });

      return {
        nodes,
        links,
        stats: {
          totalNodes: nodes.length,
          totalRelationships: links.length,
          connectedCompanies: companies.length,
          materialCategories: categories.length,
          industryConnections: links.length,
        },
      };
    } catch (err) {
      console.warn('Error constructing dynamic graph from database:', err.message);
      return {
        nodes: [],
        links: [],
        stats: {
          totalNodes: 0,
          totalRelationships: 0,
          connectedCompanies: 0,
          materialCategories: 0,
          industryConnections: 0,
        },
      };
    }
  }

  async getFullNetwork() {
    try {
      const result = await graphBuilder.runCypher(`
        MATCH (n)
        OPTIONAL MATCH (n)-[r]->(m)
        RETURN n, r, m LIMIT 100;
      `);

      if (!result || result.records.length === 0) {
        return await this.getDynamicGraphFromDB();
      }

      const nodesMap = new Map();
      const links = [];

      result.records.forEach((record) => {
        const nodeA = record.get('n');
        const rel = record.get('r');
        const nodeB = record.get('m');

        if (nodeA) {
          nodesMap.set(nodeA.identity.toString(), {
            id: nodeA.identity.toString(),
            label: nodeA.properties.name || nodeA.properties.title || 'Node',
            type: nodeA.labels[0] || 'Node',
            color: this.getNodeColor(nodeA.labels[0]),
          });
        }

        if (nodeB) {
          nodesMap.set(nodeB.identity.toString(), {
            id: nodeB.identity.toString(),
            label: nodeB.properties.name || nodeB.properties.title || 'Node',
            type: nodeB.labels[0] || 'Node',
            color: this.getNodeColor(nodeB.labels[0]),
          });
        }

        if (rel) {
          links.push({
            source: rel.start.toString(),
            target: rel.end.toString(),
            label: rel.type,
            color: this.getEdgeColor(rel.type),
          });
        }
      });

      const nodes = Array.from(nodesMap.values());

      if (nodes.length === 0) {
        return await this.getDynamicGraphFromDB();
      }

      return {
        nodes,
        links,
        stats: {
          totalNodes: nodes.length,
          totalRelationships: links.length,
          connectedCompanies: nodes.filter((n) => n.type === 'Company').length,
          materialCategories: nodes.filter((n) => n.type === 'Category').length,
          industryConnections: nodes.filter((n) => n.type === 'Industry').length,
        },
      };
    } catch (err) {
      return await this.getDynamicGraphFromDB();
    }
  }

  async getCompanyGraph(companyId) {
    try {
      const result = await graphBuilder.runCypher(
        `MATCH (c:Company {id: $companyId})-[r]-(m) RETURN c as n, r, m LIMIT 50;`,
        { companyId: companyId.toString() }
      );
      if (!result || result.records.length === 0) return await this.getFullNetwork();
      return this.parseCypherResult(result);
    } catch (err) {
      return await this.getFullNetwork();
    }
  }

  async getMaterialGraph(materialId) {
    try {
      const result = await graphBuilder.runCypher(
        `MATCH (m:Material {id: $materialId})-[r]-(n) RETURN m as n, r, n as m LIMIT 50;`,
        { materialId: materialId.toString() }
      );
      if (!result || result.records.length === 0) return await this.getFullNetwork();
      return this.parseCypherResult(result);
    } catch (err) {
      return await this.getFullNetwork();
    }
  }

  async getCompanyRelations(companyId) {
    try {
      const result = await graphBuilder.runCypher(
        `MATCH (c:Company {id: $companyId})-[r:MATCHED_WITH]-(c2:Company) RETURN c2;`,
        { companyId: companyId.toString() }
      );
      if (!result || result.records.length === 0) {
        const full = await this.getFullNetwork();
        return full.nodes.filter((n) => n.type === 'Company');
      }
      return result.records.map((rec) => {
        const comp = rec.get('c2');
        return {
          id: comp.identity.toString(),
          label: comp.properties.name || 'Company',
          type: 'Company',
        };
      });
    } catch (err) {
      const full = await this.getFullNetwork();
      return full.nodes.filter((n) => n.type === 'Company');
    }
  }

  parseCypherResult(result) {
    const nodesMap = new Map();
    const links = [];

    result.records.forEach((record) => {
      const nodeA = record.get('n');
      const rel = record.get('r');
      const nodeB = record.get('m');

      if (nodeA) {
        nodesMap.set(nodeA.identity.toString(), {
          id: nodeA.identity.toString(),
          label: nodeA.properties.name || nodeA.properties.title || 'Node',
          type: nodeA.labels[0] || 'Node',
          color: this.getNodeColor(nodeA.labels[0]),
        });
      }

      if (nodeB) {
        nodesMap.set(nodeB.identity.toString(), {
          id: nodeB.identity.toString(),
          label: nodeB.properties.name || nodeB.properties.title || 'Node',
          type: nodeB.labels[0] || 'Node',
          color: this.getNodeColor(nodeB.labels[0]),
        });
      }

      if (rel) {
        links.push({
          source: rel.start.toString(),
          target: rel.end.toString(),
          label: rel.type,
          color: this.getEdgeColor(rel.type),
        });
      }
    });

    const nodes = Array.from(nodesMap.values());
    return {
      nodes,
      links,
      stats: {
        totalNodes: nodes.length,
        totalRelationships: links.length,
        connectedCompanies: nodes.filter((n) => n.type === 'Company').length,
        materialCategories: nodes.filter((n) => n.type === 'Category').length,
        industryConnections: nodes.filter((n) => n.type === 'Industry').length,
      },
    };
  }

  getNodeColor(type) {
    switch (type) {
      case 'Company':
        return '#3b82f6';
      case 'Material':
        return '#10b981';
      case 'Industry':
        return '#a855f7';
      case 'Category':
        return '#f97316';
      case 'Location':
        return '#6b7280';
      default:
        return '#64748b';
    }
  }

  getEdgeColor(type) {
    switch (type) {
      case 'SUPPLIES':
        return '#10b981';
      case 'REQUESTS':
        return '#3b82f6';
      case 'MATCHED_WITH':
        return '#eab308';
      case 'PURCHASED':
        return '#a855f7';
      default:
        return '#94a3b8';
    }
  }
}

module.exports = new GraphService();
