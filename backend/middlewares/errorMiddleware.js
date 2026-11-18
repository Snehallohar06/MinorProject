import { errorResponse } from '../utils/responseFormatter.js';

/**
 * 404 Handler for undefined routes
 */
export const notFound = (req, res, next) => {
  return errorResponse(res, 404, `Not Found - Route ${req.originalUrl} does not exist`);
};

/**
 * Central Error Handler Middleware
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Mongoose bad ObjectId / CastError
  if (err.name === 'CastError') {
    message = `Resource not found with id: ${err.value}`;
    statusCode = 404;
  }

  // Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate field value entered: ${field} '${err.keyValue[field]}' already exists.`;
    statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    message = 'Validation failed';
    statusCode = 400;
    errors = Object.values(err.errors).map(val => val.message);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    message = 'Invalid authentication token';
    statusCode = 401;
  }

  if (err.name === 'TokenExpiredError') {
    message = 'Authentication token expired';
    statusCode = 401;
  }

  console.error(`[Error] ${statusCode} - ${message}`, process.env.NODE_ENV === 'development' ? err.stack : '');

  return errorResponse(
    res,
    statusCode,
    message,
    errors || (process.env.NODE_ENV === 'development' ? { stack: err.stack } : null)
  );
};
