import express from 'express';
import { protect } from '../middlewares/authMiddleware.js';
import { updateBusLocation, getBusTracking, getAllTracking } from '../controllers/trackingController.js';

const router = express.Router();

router.get('/', protect, getAllTracking);
router.patch('/:busId/location', protect, updateBusLocation);
router.get('/:busId', protect, getBusTracking);

export default router;
