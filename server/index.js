import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import prisma from './config/db.js';

// Routes imports
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import tagRoutes from './routes/tagRoutes.js';
import promptRoutes from './routes/promptRoutes.js';
import commentRoutes from './routes/commentRoutes.js';

// Middlewares imports
import { errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Comprehensive diagnostics health check endpoint
app.get('/api/health', async (req, res) => {
  const healthInfo = {
    status: 'HEALTHY',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
    server: 'UP',
    database: {
      connection: 'UNKNOWN',
      pool: 'UNKNOWN',
      recordsExist: false,
    },
    envVariables: {
      PORT: process.env.PORT ? 'LOADED' : 'MISSING',
      DATABASE_URL: process.env.DATABASE_URL ? 'LOADED (MASKED)' : 'MISSING',
      JWT_SECRET: process.env.JWT_SECRET ? 'LOADED (MASKED)' : 'MISSING',
    },
    jwtConfig: 'INVALID'
  };

  try {
    // 1. Verify Database connection & connection pool latency
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const latency = Date.now() - start;
    
    healthInfo.database.connection = 'CONNECTED';
    healthInfo.database.pool = `HEALTHY (latency: ${latency}ms)`;
  } catch (error) {
    healthInfo.status = 'UNHEALTHY';
    healthInfo.database.connection = 'DISCONNECTED';
    healthInfo.database.pool = 'ERROR: ' + error.message;
  }

  try {
    // 2. Verify Seed data exists
    const usersCount = await prisma.user.count();
    const promptsCount = await prisma.prompt.count();
    
    if (usersCount > 0 && promptsCount > 0) {
      healthInfo.database.recordsExist = true;
    }
  } catch (error) {
    healthInfo.database.recordsExist = false;
  }

  // 3. Verify JWT configuration
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    healthInfo.jwtConfig = 'VALID (Secure secret loaded)';
  } else {
    healthInfo.status = 'UNHEALTHY';
    healthInfo.jwtConfig = 'INVALID (Secret missing or too short)';
  }

  const statusCode = healthInfo.status === 'HEALTHY' ? 200 : 500;
  res.status(statusCode).json(healthInfo);
});

// App Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/prompts', promptRoutes);
app.use('/api/comments', commentRoutes);

// Global Error Handler Middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
