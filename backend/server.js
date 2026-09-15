require('dotenv').config();
const http = require('http');
const app = require('./app');
const { connectPostgres } = require('./config/postgres');
const { connectNeo4j } = require('./config/neo4j');
const { initSocketServer } = require('./socket/socketServer');

const PORT = process.env.PORT || 5000;

// Enforce critical environment variables at startup
const requiredEnvVars = ['JWT_SECRET'];
const missingVars = requiredEnvVars.filter((key) => !process.env[key]);
if (missingVars.length > 0) {
  console.error(`❌ FATAL CONFIGURATION ERROR: Missing required environment variable(s): ${missingVars.join(', ')}`);
  console.error('Server cannot start safely without required cryptographic keys.');
  process.exit(1);
}

let server;

const startServer = async () => {
  await connectPostgres();
  await connectNeo4j();

  const httpServer = http.createServer(app);
  initSocketServer(httpServer);

  server = httpServer.listen(PORT, () => {
    console.log(`🚀 EcoExchange Backend Server running on port ${PORT}`);
    console.log(`📡 Health Check URL: http://localhost:${PORT}/api/v1/health`);
    console.log(`⚡ Socket.IO Real-Time Engine Active on Port ${PORT}`);
    console.log(`🤖 GROQ_API_KEY configured: ${!!(process.env.GROQ_API_KEY || process.env.GROK_API_KEY)}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use by another background node process.`);
    } else {
      console.error('❌ Server error:', err);
    }
  });
};

startServer();
