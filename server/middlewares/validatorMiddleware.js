import { validationResult } from 'express-validator';
import { BadRequestError } from '../utils/errors.js';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg,
      value: err.value
    }));
    throw new BadRequestError('Validation failed', formattedErrors);
  }
  next();
};
