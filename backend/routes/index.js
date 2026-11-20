import express from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import studentRoutes from './studentRoutes.js';
import courseRoutes from './courseRoutes.js';
import departmentRoutes from './departmentRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import parentRoutes from './parentRoutes.js';
import biometricRoutes from './biometricRoutes.js';
// Person 2 routes
import busRoutes from './busRoutes.js';
import routeRoutes from './routeRoutes.js';
import tripRoutes from './tripRoutes.js';
import boardingRoutes from './boardingRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';
import trackingRoutes from './trackingRoutes.js';
import staffRoutes from './staffRoutes.js';
import reportRoutes from './reportRoutes.js';
import manifestRoutes from './manifestRoutes.js';
import settingsRoutes from './settingsRoutes.js';

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'VisionTrack API is healthy and operational',
    timestamp: new Date().toISOString()
  });
});

// Person 1 routes (DO NOT MODIFY)
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/students', studentRoutes);
router.use('/courses', courseRoutes);
router.use('/departments', departmentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/parents', parentRoutes);
router.use('/biometrics', biometricRoutes);
router.use('/', dashboardRoutes);

// Person 2 routes
router.use('/buses', busRoutes);
router.use('/routes', routeRoutes);
router.use('/trips', tripRoutes);
router.use('/', boardingRoutes);           // handles /boarding, /departure, /boarding-records
router.use('/attendance', attendanceRoutes);
router.use('/tracking', trackingRoutes);
router.use('/staff', staffRoutes);
router.use('/reports', reportRoutes);
router.use('/manifests', manifestRoutes);
router.use('/settings', settingsRoutes);

export default router;
