import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { seedDatabase } from './config/seed.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorMiddleware.js';
import User from './models/User.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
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

    const server = app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`  VisionTrack Backend Server running on port ${PORT}`);
      console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`  API Base URL: http://localhost:${PORT}/api`);
      console.log(`=======================================================`);
    });

    return server;
  } catch (error) {
    console.error(`[Server Error] Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

export default app;
