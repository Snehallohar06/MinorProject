import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { createRoute, getAllRoutes, getRouteById, updateRoute } from '../controllers/routeController.js';

const router = express.Router();

router.post('/', protect, authorize('admin'), createRoute);
router.get('/', protect, authorize('admin', 'staff'), getAllRoutes);
router.get('/:id', protect, getRouteById);
router.put('/:id', protect, authorize('admin'), updateRoute);

export default router;
