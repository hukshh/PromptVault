import express from 'express';
import { body, param, query } from 'express-validator';
import * as promptController from '../controllers/promptController.js';
import * as commentController from '../controllers/commentController.js';
import { validateRequest } from '../middlewares/validatorMiddleware.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

const createPromptValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Prompt title is required')
    .isLength({ max: 255 }).withMessage('Title cannot exceed 255 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  body('content')
    .trim()
    .notEmpty().withMessage('Prompt template content is required'),
  body('categoryId')
    .notEmpty().withMessage('Category ID is required')
    .isInt().withMessage('Category ID must be an integer'),
  body('tagIds')
    .optional()
    .isArray().withMessage('tagIds must be an array of tag IDs')
    .custom((value) => {
      if (value && !value.every(Number.isInteger)) {
        throw new Error('All tag IDs must be integers');
      }
      return true;
    })
];

const updatePromptValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Prompt title cannot be empty')
    .isLength({ max: 255 }).withMessage('Title cannot exceed 255 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty().withMessage('Description cannot be empty'),
  body('content')
    .optional()
    .trim()
    .notEmpty().withMessage('Prompt template content cannot be empty'),
  body('categoryId')
    .optional()
    .isInt().withMessage('Category ID must be an integer'),
  body('tagIds')
    .optional()
    .isArray().withMessage('tagIds must be an array of tag IDs')
    .custom((value) => {
      if (value && !value.every(Number.isInteger)) {
        throw new Error('All tag IDs must be integers');
      }
      return true;
    })
];

const getPromptsQueryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be an integer between 1 and 100'),
  query('categoryId').optional().isInt().withMessage('categoryId filter must be an integer'),
  query('tag').optional().trim().isString().withMessage('tag filter must be a string'),
  query('search').optional().trim().isString().withMessage('search must be a string')
];

const idParamValidation = [
  param('id').isInt().withMessage('ID must be a valid integer')
];

const createCommentValidation = [
  param('promptId').isInt().withMessage('Prompt ID must be an integer'),
  body('comment').trim().notEmpty().withMessage('Comment text is required')
];

const getCommentsValidation = [
  param('promptId').isInt().withMessage('Prompt ID must be an integer')
];

// Public routes
router.get('/', getPromptsQueryValidation, validateRequest, promptController.getAll);
router.get('/:id', idParamValidation, validateRequest, promptController.getById);
router.get('/:promptId/comments', getCommentsValidation, validateRequest, commentController.getByPrompt);

// Protected routes
router.post('/', authenticate, createPromptValidation, validateRequest, promptController.create);
router.put('/:id', authenticate, [...idParamValidation, ...updatePromptValidation], validateRequest, promptController.update);
router.delete('/:id', authenticate, idParamValidation, validateRequest, promptController.remove);

// Toggle Likes & Bookmarks
router.post('/:id/like', authenticate, idParamValidation, validateRequest, promptController.likeToggle);
router.post('/:id/bookmark', authenticate, idParamValidation, validateRequest, promptController.bookmarkToggle);

// Create Comment
router.post('/:promptId/comments', authenticate, createCommentValidation, validateRequest, commentController.create);

export default router;
