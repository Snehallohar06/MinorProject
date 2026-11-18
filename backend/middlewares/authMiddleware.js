import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { errorResponse } from '../utils/responseFormatter.js';

/**
 * Protect routes - Verify JWT token from Bearer header or cookie
 */
export const protect = async (req, res, next) => {
  let token;

  // Check Bearer token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    // Check cookie
    token = req.cookies.token;
  }

  if (!token) {
    return errorResponse(res, 401, 'Not authorized. No token provided.');
  }

  try {
    const secret = process.env.JWT_SECRET || 'visiontrack_super_secret_jwt_key_2026_secure';
    const decoded = jwt.verify(token, secret);

    // Fetch user without password
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return errorResponse(res, 401, 'Not authorized. User no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('[AuthMiddleware] Token error:', error.message);
    return errorResponse(res, 401, 'Not authorized. Token is invalid or expired.');
  }
};

/**
 * Authorize specific roles
 * @param  {...string} roles - e.g. 'admin', 'staff', 'parent', 'student'
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Access denied. Role '${req.user ? req.user.role : 'Unknown'}' is not authorized to access this resource.`
      );
    }
    next();
  };
};
