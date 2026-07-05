import express from 'express';
import { param } from 'express-validator';
import * as commentController from '../controllers/commentController.js';
import { validateRequest } from '../middlewares/validatorMiddleware.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

const idParamValidation = [
  param('id').isInt().withMessage('ID must be a valid integer')
];

// Protected delete route
router.delete('/:id', authenticate, idParamValidation, validateRequest, commentController.remove);

export default router;
