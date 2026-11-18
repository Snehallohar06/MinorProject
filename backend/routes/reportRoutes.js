import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { getTripReports } from '../controllers/reportController.js';

const router = express.Router();

router.get('/trips', protect, authorize('admin', 'staff'), getTripReports);

export default router;
