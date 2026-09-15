const { driver, connectNeo4j } = require('../config/neo4j');

async function checkNeo4j() {
  await connectNeo4j();
  try {
    const session = driver.session();
    const result = await session.run('MATCH (n) RETURN count(n) as count;');
    console.log('Neo4j Node Count:', result.records[0].get('count').toNumber());
    await session.close();
  } catch (err) {
    console.log('Neo4j not connected or query error:', err.message);
  } finally {
    await driver.close();
    process.exit(0);
  }
}

checkNeo4j();
