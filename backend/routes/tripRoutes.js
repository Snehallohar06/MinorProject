import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { createTrip, getAllTrips, getTripById, endTrip } from '../controllers/tripController.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'staff'), createTrip);
router.get('/', protect, authorize('admin', 'staff'), getAllTrips);
router.get('/:id', protect, authorize('admin', 'staff'), getTripById);
router.patch('/:id/end', protect, authorize('admin', 'staff'), endTrip);

export default router;
