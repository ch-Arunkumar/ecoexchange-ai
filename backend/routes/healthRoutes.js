const express = require('express');
const router = express.Router();
const { getPostgresStatus } = require('../config/postgres');
const { getNeo4jStatus } = require('../config/neo4j');
const mapsService = require('../services/mapsService');

// General Health Check
router.get('/health', (req, res) => {
  const isGroqConfigured = Boolean(
    process.env.GROQ_API_KEY &&
    !process.env.GROQ_API_KEY.includes('your_groq_api_key') &&
    process.env.GROQ_API_KEY.trim() !== ''
  );

  const pgStatus = getPostgresStatus();
  const neo4jStatus = getNeo4jStatus();

  res.status(200).json({
    status: pgStatus.includes('Connected') ? 'OK' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    services: {
      application: 'OK',
      postgres: pgStatus,
      neo4j: neo4jStatus,
      aiVision: isGroqConfigured ? 'Configured' : 'Offline Heuristics Active',
      maps: mapsService.isConfigured ? 'Google Maps API' : 'Spatial Coordinate Engine',
    },
  });
});

// Liveness Probe (Is process running)
router.get('/health/liveness', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// Readiness Probe (Are core dependencies available to serve traffic)
router.get('/health/readiness', (req, res) => {
  const pgStatus = getPostgresStatus();
  const isReady = pgStatus.includes('Connected');

  if (!isReady) {
    return res.status(503).json({
      status: 'UNAVAILABLE',
      reason: 'Core PostgreSQL database connection not ready',
      services: {
        postgres: pgStatus,
      },
    });
  }

  res.status(200).json({
    status: 'READY',
    timestamp: new Date().toISOString(),
    services: {
      postgres: pgStatus,
      neo4j: getNeo4jStatus(),
    },
  });
});

module.exports = router;
