import express from 'express';
import {
  getUsers,
  getUserById,
  updateUser
} from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// 5. GET /api/users (Admin only)
router.get('/', protect, authorize('admin'), getUsers);

// 6. GET /api/users/:id (Admin or Self)
router.get('/:id', protect, getUserById);

// 7. PUT /api/users/:id (Admin or Self)
router.put('/:id', protect, updateUser);

export default router;
