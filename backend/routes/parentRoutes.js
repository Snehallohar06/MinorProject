import express from 'express';
import { getMyStudent } from '../controllers/parentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 26. GET /api/parents/me/student
router.get('/me/student', protect, authorize('parent', 'admin'), getMyStudent);

export default router;
