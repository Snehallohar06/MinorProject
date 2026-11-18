import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { getManifest } from '../controllers/manifestController.js';

const router = express.Router();

router.get('/:tripId', protect, authorize('admin', 'staff'), getManifest);

export default router;
