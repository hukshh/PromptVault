import express from 'express';
import { body, param } from 'express-validator';
import * as categoryController from '../controllers/categoryController.js';
import { validateRequest } from '../middlewares/validatorMiddleware.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

const categoryValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Category name is required')
    .isLength({ max: 100 }).withMessage('Category name cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isString().withMessage('Description must be a string')
];

const idParamValidation = [
  param('id').isInt().withMessage('ID must be a valid integer')
];

// Public read routes
router.get('/', categoryController.getAll);
router.get('/:id', idParamValidation, validateRequest, categoryController.getById);

// Protected write routes
router.post('/', authenticate, categoryValidation, validateRequest, categoryController.create);
router.put('/:id', authenticate, [...idParamValidation, ...categoryValidation], validateRequest, categoryController.update);
router.delete('/:id', authenticate, idParamValidation, validateRequest, categoryController.remove);

export default router;
