export class APIError extends Error {
  constructor(message, statusCode, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.success = false;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends APIError {
  constructor(message = 'Bad Request', errors = []) {
    super(message, 400, errors);
  }
}

export class UnauthorizedError extends APIError {
  constructor(message = 'Unauthorized', errors = []) {
    super(message, 401, errors);
  }
}

export class ForbiddenError extends APIError {
  constructor(message = 'Forbidden', errors = []) {
    super(message, 403, errors);
  }
}

export class NotFoundError extends APIError {
  constructor(message = 'Resource Not Found', errors = []) {
    super(message, 404, errors);
  }
}

export class InternalServerError extends APIError {
  constructor(message = 'Internal Server Error', errors = []) {
    super(message, 500, errors);
  }
}
