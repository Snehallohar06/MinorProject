import express from 'express';
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  toggleStudentStatus,
  getMyTravelHistory,
  getMyProfile
} from '../controllers/studentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
import { validateStudent } from '../middlewares/validationMiddleware.js';

const router = express.Router();

// 25. GET /api/students/me/travel-history and /api/students/me (Must be defined before /:id)
router.get('/me', protect, getMyProfile);
router.get('/me/travel-history', protect, authorize('student', 'admin'), getMyTravelHistory);

// 8. POST /api/students
router.post('/', protect, authorize('admin', 'staff'), validateStudent, createStudent);

// 9. GET /api/students
router.get('/', protect, getStudents);

// 10. GET /api/students/:id
router.get('/:id', protect, getStudentById);

// 11. PUT /api/students/:id
router.put('/:id', protect, authorize('admin', 'staff'), updateStudent);

// 12. DELETE /api/students/:id
router.delete('/:id', protect, authorize('admin'), deleteStudent);

// 13. PATCH /api/students/:id/status
router.patch('/:id/status', protect, authorize('admin', 'staff'), toggleStudentStatus);

export default router;




