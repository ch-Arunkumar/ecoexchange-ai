const neo4j = require('neo4j-driver');

const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
const user = process.env.NEO4J_USERNAME || 'neo4j';
const password = process.env.NEO4J_PASSWORD || 'password';

const driver = neo4j.driver(uri, neo4j.auth.basic(user, password));

let isNeo4jConnected = false;

const connectNeo4j = async () => {
  try {
    await driver.verifyConnectivity();
    isNeo4jConnected = true;
    console.log('✔ Neo4j Graph Database Connected Successfully');
  } catch (error) {
    isNeo4jConnected = false;
    console.warn('⚠️ Neo4j Connection Warning:', error.message);
  }
};

const getNeo4jStatus = () => (isNeo4jConnected ? 'Connected' : 'Disconnected (Relational Graph Fallback Active)');

const getNeo4jDriver = () => driver;

module.exports = {
  driver,
  getNeo4jDriver,
  connectNeo4j,
  getNeo4jStatus,
};
