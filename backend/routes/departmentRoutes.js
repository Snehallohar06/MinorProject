import express from 'express';
import {
  createDepartment,
  getDepartments
} from '../controllers/departmentController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 17. POST /api/departments (Admin)
router.post('/', protect, authorize('admin'), createDepartment);

// 18. GET /api/departments (Public/Authenticated)
router.get('/', getDepartments);

export default router;

