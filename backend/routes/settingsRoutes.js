import express from 'express';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { getSettings, updateSettings, resetSettings } from '../controllers/settingsController.js';

const router = express.Router();

router.get('/', protect, authorize('admin'), getSettings);
router.put('/', protect, authorize('admin'), updateSettings);
router.post('/reset', protect, authorize('admin'), resetSettings);

export default router;
