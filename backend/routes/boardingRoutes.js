import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { recordBoarding, recordDeparture, getBoardingRecords } from '../controllers/boardingController.js';

const router = express.Router();

router.post('/boarding', protect, authorize('admin', 'staff'), recordBoarding);
router.post('/departure', protect, authorize('admin', 'staff'), recordDeparture);
router.get('/boarding-records', protect, authorize('admin', 'staff', 'student'), getBoardingRecords);

export default router;
