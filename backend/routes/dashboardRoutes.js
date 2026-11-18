import express from 'express';
import {
  getStudentDashboard,
  getParentDashboard,
  getAdminDashboard
} from '../controllers/dashboardController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 19. GET /api/student/dashboard
router.get('/student/dashboard', protect, authorize('student', 'admin'), getStudentDashboard);

// 20. GET /api/parent/dashboard
router.get('/parent/dashboard', protect, authorize('parent', 'admin'), getParentDashboard);

// 21. GET /api/admin/dashboard
router.get('/admin/dashboard', protect, authorize('admin'), getAdminDashboard);

export default router;
