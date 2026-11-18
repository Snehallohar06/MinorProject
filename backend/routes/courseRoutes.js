import express from 'express';
import {
  createCourse,
  getCourses,
  deleteCourse
} from '../controllers/courseController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { validateCourse } from '../middlewares/validationMiddleware.js';

const router = express.Router();

// 14. POST /api/courses (Admin)
router.post('/', protect, authorize('admin'), validateCourse, createCourse);

// 15. GET /api/courses (Public/Authenticated)
router.get('/', getCourses);

// 16. DELETE /api/courses/:id (Admin)
router.delete('/:id', protect, authorize('admin'), deleteCourse);

export default router;



