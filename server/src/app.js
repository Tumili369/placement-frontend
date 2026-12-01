import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { query } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import problemRoutes from './routes/problem.routes.js';
import taskRoutes from './routes/task.routes.js';
import sessionRoutes from './routes/session.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import noteRoutes from './routes/note.routes.js';

dotenv.config();

const app = express();

// Trust proxy for production cloud deployments (Render, Vercel, Railway, etc.)
app.set('trust proxy', 1);

// Request logging
app.use(morgan('dev'));

// CORS configuration supporting credentials (cookies)
const allowedOrigins = [
  process.env.CLIENT_URL,
  'https://tumiliplacementsguide.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173'
].filter(Boolean).map(url => url.replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      
      const cleanOrigin = origin.replace(/\/$/, '');
      const isAllowed = 
        allowedOrigins.includes(cleanOrigin) ||
        cleanOrigin.endsWith('.vercel.app') ||
        process.env.NODE_ENV === 'development';

      if (isAllowed) {
        callback(null, true);
      } else {
        console.warn(`[CORS Blocked]: Origin ${origin} not in allowed list:`, allowedOrigins);
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Mount Authentication and Resource routes (supports both /api/v1 prefix and root prefix)
app.use('/api/v1/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/api/v1/problems', problemRoutes);
app.use('/problems', problemRoutes);

app.use('/api/v1/tasks', taskRoutes);
app.use('/tasks', taskRoutes);

app.use('/api/v1/sessions', sessionRoutes);
app.use('/sessions', sessionRoutes);

app.use('/api/v1/analytics', analyticsRoutes);
app.use('/analytics', analyticsRoutes);

app.use('/api/v1/notes', noteRoutes);
app.use('/notes', noteRoutes);

const healthHandler = async (req, res) => {
  let dbStatus = 'disconnected';
  try {
    const dbTest = await query('SELECT 1');
    if (dbTest && dbTest.rowCount > 0) {
      dbStatus = 'connected';
    }
  } catch (err) {
    dbStatus = 'unreachable';
  }

  res.status(200).json({
    status: 'online',
    app: 'Placement OS API',
    tagline: 'Build Skills. Track Progress. Get Placed.',
    version: '1.0.0',
    database: dbStatus,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
};

app.get('/api/v1/health', healthHandler);
app.get('/health', healthHandler);

const topicsHandler = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT id, name, category, description FROM topics ORDER BY category, name ASC'
    );
    res.set('Cache-Control', 'public, max-age=300');
    res.status(200).json({
      success: true,
      count: result.rowCount,
      topics: result.rows
    });
  } catch (error) {
    next(error);
  }
};

app.get('/api/v1/topics', topicsHandler);
app.get('/topics', topicsHandler);

// 404 Handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found on this server.`
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('[Placement OS Server Error]:', err);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
});

export default app;
