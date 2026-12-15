import { env } from '../config/env.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'Something went wrong. Please try again.';

  if (err.code === 11000) {
    statusCode = 409;
    message = 'An account with this email already exists.';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const firstErr = Object.values(err.errors || {})[0];
    message = firstErr?.message || 'Invalid input data.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format.';
  }

  if (!env.isProduction && statusCode === 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
