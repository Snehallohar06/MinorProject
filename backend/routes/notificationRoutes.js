import express from 'express';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../controllers/notificationController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 22. GET /api/notifications
router.get('/', protect, getNotifications);

// 24. PATCH /api/notifications/read-all (Must be defined before /:id/read)
router.patch('/read-all', protect, markAllNotificationsAsRead);

// 23. PATCH /api/notifications/:id/read
router.patch('/:id/read', protect, markNotificationAsRead);

export default router;
