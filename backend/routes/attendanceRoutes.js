import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { verifyAttendance, getAttendance } from '../controllers/attendanceController.js';

const router = express.Router();

router.post('/verify', protect, authorize('admin', 'staff'), verifyAttendance);
router.get('/', protect, authorize('admin', 'staff'), getAttendance);

export default router;
