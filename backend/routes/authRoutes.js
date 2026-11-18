import express from 'express';
import {
  register,
  login,
  logout,
  getMe
} from '../controllers/authController.js';
import { protect } from '../middlewares/authMiddleware.js';
import {
  validateRegister,
  validateLogin
} from '../middlewares/validationMiddleware.js';

const router = express.Router();

// 1. POST /api/auth/register
router.post('/register', validateRegister, register);

// 2. POST /api/auth/login
router.post('/login', validateLogin, login);

// 3. POST /api/auth/logout
router.post('/logout', logout);

// 4. GET /api/auth/me
router.get('/me', protect, getMe);

export default router;
