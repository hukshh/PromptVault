import express from 'express';
import { body, param } from 'express-validator';
import * as tagController from '../controllers/tagController.js';
import { validateRequest } from '../middlewares/validatorMiddleware.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

const tagValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tag name is required')
    .isLength({ max: 50 }).withMessage('Tag name cannot exceed 50 characters')
];

const idParamValidation = [
  param('id').isInt().withMessage('ID must be a valid integer')
];

// Public read routes
router.get('/', tagController.getAll);
router.get('/:id', idParamValidation, validateRequest, tagController.getById);

// Protected write routes
router.post('/', authenticate, tagValidation, validateRequest, tagController.create);
router.put('/:id', authenticate, [...idParamValidation, ...tagValidation], validateRequest, tagController.update);
router.delete('/:id', authenticate, idParamValidation, validateRequest, tagController.remove);

export default router;
