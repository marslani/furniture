const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const helmet = require('helmet');
const xss = require('xss-clean');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

dotenv.config();

const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const userRoutes = require('./routes/userRoutes');
// FIX: Added auth routes for admin login/logout
const authRoutes = require('./routes/authRoutes');
// FIX: Added notification routes
const notificationRoutes = require('./routes/notificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const aiDesignerRoutes = require('./routes/aiDesignerRoutes');

const app = express();
const server = http.createServer(app);
const { Server } = require('socket.io');

// CORS configuration – use an allowlist from env or sensible defaults
// Important: when requests use credentials (cookies) the Access-Control-Allow-Origin
// header must be a specific origin (not '*'). We parse ALLOWED_ORIGINS or use FRONTEND_URL.
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : [process.env.FRONTEND_URL || 'http://localhost:5174', 'http://localhost:5173', 'http://localhost:3000'];

const corsOptions = {
  origin: function (origin, callback) {
    // allow requests with no origin (e.g., server-to-server, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);
    console.warn('CORS: blocked origin', origin);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  exposedHeaders: ['Set-Cookie']
};

// Socket.io has its own cors option; pass the allowed origins array
const ioCorsOptions = {
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
};

const io = new Server(server, {
  cors: ioCorsOptions,
  transports: ['websocket', 'polling'],
  connecting: true
});

// attach io to app for controllers to emit
app.set('io', io);

// connect DB
connectDB()
  .then(() => {
    // ensure admin user exists with credentials from .env
    const { createAdmin } = require('./scripts/createAdmin');
    // createAdmin will log its own result; errors are caught and logged
    createAdmin().catch(err => {
      console.error('Failed to create/update admin user:', err);
    });
  });

// Global middleware
// CORS is handled by the allowlist above (supports credentials and allowed origins)
// Do NOT use wildcard '*' when credentials are required by browser; that breaks preflight.
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors(corsOptions));
app.use(xss());
app.use(mongoSanitize());
// static uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// ensure logs dir exists
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
const accessLogStream = fs.createWriteStream(path.join(logsDir, 'requestLogs.log'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skipFailedRequests: true
});
app.use(limiter);
app.use('/api/ai-designer', aiDesignerRoutes);

// Routes
// FIX: Added /api/auth routes for admin authentication
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/materials', require('./routes/materialRoutes'));
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
// FIX: Added /api/notifications routes
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', require('./routes/settingsRoutes'));

// FIX: Enhanced global error handler with better logging and messages
app.use((err, req, res, next) => {
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  // Handle CSRF errors
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ 
      message: 'Invalid CSRF token',
      error: 'CSRF_TOKEN_ERROR'
    });
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      error: 'VALIDATION_ERROR',
      details: err.message
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Invalid token',
      error: 'JWT_ERROR'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token expired',
      error: 'TOKEN_EXPIRED'
    });
  }

  // Default error response
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
    error: err.code || 'SERVER_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// socket handling (moved to sockets/orderSocket.js)
const orderSocket = require('./sockets/orderSocket');
orderSocket(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
