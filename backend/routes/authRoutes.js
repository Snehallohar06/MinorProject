import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  changePassword,
  requestPasswordReset,
  getPasswordResetRequests,
  adminResetPassword
} from '../controllers/authController.js';
import { protect, authorize } from '../middlewares/authMiddleware.js';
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

// 5. POST & PUT /api/auth/change-password
router.post('/change-password', changePassword);
router.put('/change-password', changePassword);

// 6. POST /api/auth/forgot-password (Admin-Assisted Recovery Request)
router.post('/forgot-password', requestPasswordReset);

// 7. GET /api/auth/password-reset-requests (Admin only)
router.get('/password-reset-requests', protect, authorize('admin'), getPasswordResetRequests);

// 8. POST /api/auth/admin-reset-password (Admin only)
router.post('/admin-reset-password', protect, authorize('admin'), adminResetPassword);

export default router;
