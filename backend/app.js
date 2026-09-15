const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

// Route Imports
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const companyRoutes = require('./routes/companyRoutes');
const materialRoutes = require('./routes/materialRoutes');
const marketplaceRoutes = require('./routes/marketplaceRoutes');
const buyerRequestRoutes = require('./routes/buyerRequestRoutes');
const dealRoutes = require('./routes/dealRoutes');
const graphRoutes = require('./routes/graphRoutes');
const sustainabilityRoutes = require('./routes/sustainabilityRoutes');
const systemRoutes = require('./routes/systemRoutes');
const logisticsRoutes = require('./routes/logisticsRoutes');
const simulationRoutes = require('./routes/simulationRoutes');
const chatRoutes = require('./routes/chatRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const aiRoutes = require('./routes/aiRoutes');
const matchingRoutes = require('./routes/matchingRoutes');
const mapsRoutes = require('./routes/mapsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const contactRoutes = require('./routes/contactRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const rateLimit = require('express-rate-limit');


const app = express();

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows flexible client-side asset rendering while enforcing standard XSS, MIME, and Frameguard headers
    crossOriginEmbedderPolicy: false,
  })
);

// Explicit CORS Origins
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((o) => o.trim())
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin server-to-server)
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('CORS policy: Access denied from this origin.'));
      }
    },
    credentials: true,
  })
);

// Rate Limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Increased limit
  skip: (req) => req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many authentication attempts from this IP. Please try again in 15 minutes.',
  },
});

const aiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100,
  skip: (req) => process.env.NODE_ENV !== 'production' || req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'AI processing rate limit exceeded. Please wait a moment before trying again.',
  },
});

const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000, // Generous limit
  skip: (req) => process.env.NODE_ENV !== 'production' || req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1',
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'API rate limit exceeded. Please try again later.',
  },
});

// Apply rate limiting
app.use('/api/v1/auth', authLimiter);
app.use('/api/v1/ai', aiLimiter);
app.use('/api/v1/materials/verify-image', aiLimiter);
app.use('/api/', generalApiLimiter);

const path = require('path');

app.use(morgan('dev'));
app.use(express.json({ limit: '15mb' })); // Allows image base64 verification while guarding against memory exhaustion
app.use(express.urlencoded({ limit: '15mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// API Route Registration
app.use('/api/v1', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/companies', companyRoutes);
app.use('/api/v1/materials', materialRoutes);
app.use('/api/v1/marketplace', marketplaceRoutes);
app.use('/api/v1/buyer-requests', buyerRequestRoutes);
app.use('/api/v1/deals', dealRoutes);
app.use('/api/deals', dealRoutes);
app.use('/api/v1/graph', graphRoutes);
app.use('/api/v1/sustainability', sustainabilityRoutes);
app.use('/api/v1/system', systemRoutes);
app.use('/api/v1/logistics', logisticsRoutes);
app.use('/api/v1/simulation', simulationRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/matching', matchingRoutes);
app.use('/api/matching', matchingRoutes);
app.use('/api/v1/maps', mapsRoutes);
app.use('/api/v1/uploads', uploadRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/payments', paymentRoutes);

// Direct Buyer Profile Location Endpoints
const authenticate = require('./middleware/authenticate');
const { getFacilityLocation, saveFacilityLocation } = require('./controllers/facilityLocationController');
app.get('/api/buyer/profile/location', authenticate, getFacilityLocation);
app.put('/api/buyer/profile/location', authenticate, saveFacilityLocation);
app.get('/api/v1/buyer/profile/location', authenticate, getFacilityLocation);
app.put('/api/v1/buyer/profile/location', authenticate, saveFacilityLocation);

// Error Handling Middleware

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
