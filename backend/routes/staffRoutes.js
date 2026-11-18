import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { getStaffDashboard } from '../controllers/staffController.js';

const router = express.Router();

router.get('/dashboard', protect, authorize('admin', 'staff'), getStaffDashboard);

export default router;
