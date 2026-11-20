import express from 'express';
import {
  getMyStudent,
  getStudentForParent,
  getParentWardRecords,
  getParentWardNotifications,
  searchParents,
  linkParentToStudent,
  unlinkParent,
  getLinkedParents
} from '../controllers/parentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// ── Parent Personal Data Access (Strictly Protected) ─────────────────────────
// Retrieve linked ward student profile
router.get('/me/student', protect, authorize('parent', 'admin'), getMyStudent);

// Retrieve a specific student profile with strict parent ownership verification
router.get('/students/:studentId', protect, authorize('parent', 'admin'), getStudentForParent);

// Retrieve boarding / transit records for parent's ward(s)
router.get('/me/records', protect, authorize('parent', 'admin'), getParentWardRecords);

// Retrieve notifications for parent's ward(s)
router.get('/me/notifications', protect, authorize('parent', 'admin'), getParentWardNotifications);

// ── Admin-Only Parent Account Linking ─────────────────────────────────────────
// Search parent accounts by name, email, or username
router.get('/search', protect, authorize('admin'), searchParents);

// Link a registered parent account to a student
router.post('/link', protect, authorize('admin'), linkParentToStudent);

// Unlink a parent account from a student
router.post('/unlink', protect, authorize('admin'), unlinkParent);

// Retrieve all parent accounts linked to a specific student
router.get('/linked/:studentId', protect, authorize('admin'), getLinkedParents);

export default router;
