import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { isProduction } from '../config/env.js';

const DUPLICATE_MESSAGES = {
  email: 'An account with this email already exists',
  title: 'An award with this title already exists',
  slug: 'An award with this title already exists',
  'user,award': 'You have already submitted a nomination in this category',
  'award,nominee.email': 'This nominee has already been nominated in this category',
};

const normalize = (err) => {
  if (err instanceof ApiError) return err;

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return ApiError.badRequest(details[0]?.message || 'Validation failed', details);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.entries(err.errors).map(([field, e]) => ({ field, message: e.message }));
    return ApiError.badRequest(details[0]?.message || 'Validation failed', details);
  }

  if (err instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid value for ${err.path}`);
  }

  if (err?.code === 11000) {
    const key = Object.keys(err.keyPattern || err.keyValue || {}).join(',');
    return ApiError.conflict(DUPLICATE_MESSAGES[key] || 'Duplicate record');
  }

  if (err?.type === 'entity.parse.failed') {
    return ApiError.badRequest('Request body must be valid JSON');
  }

  return new ApiError(500, isProduction ? 'Something went wrong on our side' : err.message);
};

export const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler = (err, _req, res, _next) => {
  const error = normalize(err);
  if (error.statusCode >= 500 && process.env.NODE_ENV !== 'test') console.error(err);

  const body = { success: false, error: { message: error.message } };
  if (error.details) body.error.details = error.details;
  res.status(error.statusCode).json(body);
};
