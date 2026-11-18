import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { createBus, getAllBuses, getBusById, updateBus, deleteBus, updateBusStop } from '../controllers/busController.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), createBus);
router.get('/', protect, authorize('admin', 'staff'), getAllBuses);
router.get('/:id', protect, getBusById);
router.put('/:id', protect, authorize('admin'), updateBus);
router.delete('/:id', protect, authorize('admin'), deleteBus);
router.patch('/:busId/stops/:stopId', protect, authorize('admin'), updateBusStop);

export default router;
