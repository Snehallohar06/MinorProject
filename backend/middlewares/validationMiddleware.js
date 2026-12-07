import { errorResponse } from '../utils/responseFormatter.js';

/**
 * Validate registration input
 */
export const validateRegister = (req, res, next) => {
  const { name, email, username, password, role } = req.body;
  const errors = [];

  if (!name || name.trim() === '') errors.push('Name is required');
  if (!email || email.trim() === '') errors.push('Email is required');
  if (role !== 'parent' && (!username || username.trim() === '')) errors.push('Username or ID is required');
  if (!password || password.length < 6) errors.push('Password must be at least 6 characters long');

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation Error', errors);
  }
  next();
};

/**
 * Validate login input
 */
export const validateLogin = (req, res, next) => {
  const { identifier, email, username, password } = req.body;
  const idValue = identifier || email || username;

  if (!idValue || !password) {
    return errorResponse(
      res,
      400,
      'Please provide both User ID / Email and password.'
    );
  }
  next();
};

/**
 * Validate student creation
 */
export const validateStudent = (req, res, next) => {
  const { name, course, department } = req.body;
  const errors = [];

  if (!name || name.trim() === '') errors.push('Student name is required');
  if (!course || course.trim() === '') errors.push('Course is required');
  if (!department || department.trim() === '') errors.push('Department is required');

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation Error', errors);
  }
  next();
};

/**
 * Validate course creation
 */
export const validateCourse = (req, res, next) => {
  const { name, department } = req.body;
  const errors = [];

  if (!name || name.trim() === '') errors.push('Course name is required');
  if (!department || department.trim() === '') errors.push('Department is required');

  if (errors.length > 0) {
    return errorResponse(res, 400, 'Validation Error', errors);
  }
  next();
};
