import express from 'express';
import {
  enrollFace,
  recognizeFace,
  getEnrollmentStatus,
  deleteEnrollment,
  getBiometricStats
} from '../controllers/biometricController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Biometric enrollment & management (Admin only)
router.post('/enroll', protect, authorize('admin'), enrollFace);
router.delete('/enroll/:studentId', protect, authorize('admin'), deleteEnrollment);
router.get('/status/:studentId', protect, authorize('admin'), getEnrollmentStatus);
router.get('/stats', protect, authorize('admin'), getBiometricStats);

// Face recognition scanner endpoint (Staff and Admin)
router.post('/recognize', protect, authorize('admin', 'staff'), recognizeFace);

export default router;
