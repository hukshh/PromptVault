import { APIError } from '../utils/errors.js';

export const errorHandler = (err, req, res, next) => {
  console.error('💥 Error Catcher:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // Handle custom APIError instances
  if (err instanceof APIError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors
    });
  }

  // Handle Prisma unique constraint violations (P2002)
  if (err.code === 'P2002') {
    const targetFields = err.meta?.target || [];
    return res.status(409).json({
      success: false,
      message: `Conflict: Unique constraint failed on field(s) (${targetFields.join(', ')})`,
      errors: [{ field: targetFields.join(', '), message: 'Duplicate record exists.' }]
    });
  }

  // Handle Prisma foreign key constraint violations (P2003)
  if (err.code === 'P2003') {
    return res.status(400).json({
      success: false,
      message: 'Referential integrity check failed: foreign key target missing.',
      errors: [{ field: err.meta?.field_name || 'relation_id', message: 'Target record does not exist.' }]
    });
  }

  // Fallback to generic Internal Server Error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return res.status(statusCode).json({
    success: false,
    message,
    errors: process.env.NODE_ENV === 'development' ? [{ message: err.message, stack: err.stack }] : []
  });
};

// Async controller wrapper utility to catch async execution exceptions automatically
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
