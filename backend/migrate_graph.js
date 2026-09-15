require('dotenv').config();
const { supabase } = require('./config/postgres');
const { getNeo4jDriver, connectNeo4j } = require('./config/neo4j');
const graphBuilder = require('./utils/graphBuilder');

const initGraphSchema = async () => {
  console.log('🔄 Initializing Neo4j Constraints & Indexes...');
  const driver = getNeo4jDriver();

  try {
    await connectNeo4j();
    const session = driver.session();

    try {
      // 1. Constraints
      await session.run(`CREATE CONSTRAINT comp_id_unique IF NOT EXISTS FOR (c:Company) REQUIRE c.id IS UNIQUE;`);
      await session.run(`CREATE CONSTRAINT mat_id_unique IF NOT EXISTS FOR (m:Material) REQUIRE m.id IS UNIQUE;`);
      await session.run(`CREATE CONSTRAINT cat_name_unique IF NOT EXISTS FOR (cat:Category) REQUIRE cat.name IS UNIQUE;`);
      await session.run(`CREATE CONSTRAINT loc_city_unique IF NOT EXISTS FOR (l:Location) REQUIRE l.city IS UNIQUE;`);

      // 2. Indexes
      await session.run(`CREATE INDEX comp_name_idx IF NOT EXISTS FOR (c:Company) ON (c.name);`);
      await session.run(`CREATE INDEX mat_title_idx IF NOT EXISTS FOR (m:Material) ON (m.title);`);
      await session.run(`CREATE INDEX mat_category_idx IF NOT EXISTS FOR (m:Material) ON (m.category);`);

      console.log('✔ Neo4j Constraints & Indexes Initialized Cleanly.');

      // 3. Sync Supabase Entities into Neo4j Graph Nodes & Relationships
      console.log('🔄 Synchronizing Supabase Data into Neo4j Graph...');

      const { data: companies } = await supabase.from('companies').select('*');
      for (const comp of companies || []) {
        await graphBuilder.createCompanyNode(comp);
        if (comp.city) {
          await graphBuilder.runCypher(`
            MATCH (c:Company {id: $compId})
            MERGE (l:Location {city: $city})
            MERGE (c)-[:LOCATED_IN]->(l)
          `, { compId: comp.id.toString(), city: comp.city });
        }
      }

      const { data: materials } = await supabase.from('materials').select('*');
      for (const mat of materials || []) {
        await graphBuilder.createMaterialNode(mat);
      }

      const { data: buyerRequests } = await supabase.from('buyer_requests').select('*');
      for (const req of buyerRequests || []) {
        if (req.buyer_company_id && req.material_id) {
          await graphBuilder.createBuyerRequestRelationship(req.buyer_company_id, req.material_id);
        }
      }

      const { data: deals } = await supabase.from('deals').select('*');
      for (const deal of deals || []) {
        if (deal.buyer_company && deal.seller_company && deal.material_id) {
          await graphBuilder.createDealCompletedRelationship(deal.buyer_company, deal.seller_company, deal.material_id);
        }
      }

      console.log('✔ Supabase Entities & Relationships Synchronized to Neo4j Graph!');

    } finally {
      await session.close();
    }
  } catch (err) {
    console.warn('⚠️ Neo4j Migration Notice:', err.message);
  } finally {
    process.exit(0);
  }
};

initGraphSchema();
