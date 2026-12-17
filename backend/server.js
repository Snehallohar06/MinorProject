import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { seedDatabase } from './config/seed.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import User from './models/User.js';
import { setIO } from './utils/socketInstance.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configuration
const normalizeOrigin = (value) =>
  (value || '')
    .trim()
    .replace(/^['"`]+|['"`]+$/g, '')
    .replace(/^[-\s•*]+/, '')
    .trim()
    .replace(/\/+$/, '');

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'https://minor-project-bay-five.vercel.app',
    ...envOrigins
  ])
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like curl, postman) or matching allowed origins
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Process exception handlers to ensure server resilience
process.on('unhandledRejection', (reason, promise) => {
  console.error('[Unhandled Rejection at Promise]:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]:', err);
});

// Welcome route
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'VisionTrack API - University Bus Transportation Management System',
    version: '1.0.0',
    institution: 'MIT Vishwaprayag University (MIT-VPU)',
    status: 'Active',
    endpointsBase: '/api',
    documentation: 'See Postman Collection or /api/health for system status'
  });
});

// Top-level health and api index
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VisionTrack API is healthy and operational',
    timestamp: new Date().toISOString()
  });
});

app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    name: 'VisionTrack API',
    version: '1.0.0',
    endpointsBase: '/api'
  });
});

// Mount all 26 VisionTrack API endpoints
app.use('/api', apiRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Connect to Database and start server
const startServer = async () => {
  try {
    await connectDB();

    // Check if auto-seed is enabled or users collection is empty
    if (process.env.AUTO_SEED === 'true') {
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('[Server] Database is empty. Running initial seeding...');
        await seedDatabase();
      } else {
        console.log(`[Server] Database contains ${userCount} existing users. Ready to serve.`);
      }
    }

    // Create HTTP server and attach Socket.IO
    const httpServer = createServer(app);
    const io = new Server(httpServer, {
      cors: {
        origin: allowedOrigins,
        credentials: true,
        methods: ['GET', 'POST']
      }
    });

    // Socket.IO JWT authentication middleware
    io.use(async (socket, next) => {
      try {
        const token =
          socket.handshake.auth?.token ||
          socket.handshake.headers?.authorization?.replace('Bearer ', '');
        if (!token) return next(new Error('No auth token'));
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'visiontrack_super_secret_jwt_key_2026_secure');
        const user = await User.findById(decoded.id).select('-password');
        if (!user) return next(new Error('User not found'));
        socket.user = user;
        next();
      } catch (err) {
        next(new Error('Invalid token'));
      }
    });

    io.on('connection', (socket) => {
      const roomId = `user_${socket.user._id}`;
      socket.join(roomId);
      console.log(`[Socket.IO] ${socket.user.name} (${socket.user.role}) connected → room ${roomId}`);
      socket.on('disconnect', () => {
        console.log(`[Socket.IO] ${socket.user.name} disconnected`);
      });
    });

    // Register the io instance so controllers can reach it
    setIO(io);

    const server = httpServer.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`  VisionTrack Backend Server running on port ${PORT}`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  API Base URL: http://localhost:${PORT}/api`);
      console.log(`  Socket.IO: enabled`);
      console.log(`=======================================================`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`[Server Error] Port ${PORT} is already in use. Stop the process using port ${PORT} and restart.`);
      } else {
        console.error(`[Server Error] ${err.message}`);
      }
      process.exit(1);
    });

    const shutdown = () => {
      server.close(() => process.exit(0));
    };
    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);

    return server;
  } catch (error) {
    console.error(`[Server Error] Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

export default app;
