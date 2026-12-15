import { validationResult } from 'express-validator';

export function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    success: false,
    message: errors.array()[0].msg || 'Validation failed.',
    errors: errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    })),
  });
}
