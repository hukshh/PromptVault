import * as promptService from '../services/promptService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { toggleLike } from '../services/likeService.js';
import { toggleBookmark } from '../services/bookmarkService.js';

export const getAll = asyncHandler(async (req, res) => {
  const { search, categoryId, tag, page, limit } = req.query;
  
  const parsedPage = page ? parseInt(page, 10) : 1;
  const parsedLimit = limit ? parseInt(limit, 10) : 10;
  
  const { prompts, total, page: rPage, limit: rLimit } = await promptService.getAllPrompts({
    search,
    categoryId,
    tag,
    page: parsedPage,
    limit: parsedLimit
  });

  res.status(200).json({
    success: true,
    message: 'Prompts retrieved successfully',
    data: {
      prompts,
      pagination: {
        total,
        page: rPage,
        limit: rLimit,
        pages: Math.ceil(total / rLimit)
      }
    }
  });
});

export const getById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const prompt = await promptService.getPromptById(id);
  
  res.status(200).json({
    success: true,
    message: 'Prompt retrieved successfully',
    data: { prompt }
  });
});

export const create = asyncHandler(async (req, res) => {
  const { title, description, content, categoryId, tagIds } = req.body;
  const userId = req.user.id; // From authMiddleware

  const prompt = await promptService.createPrompt({
    title,
    description,
    content,
    categoryId: parseInt(categoryId, 10),
    userId,
    tagIds
  });

  res.status(201).json({
    success: true,
    message: 'Prompt created successfully',
    data: { prompt }
  });
});

export const update = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const userId = req.user.id; // From authMiddleware
  const { title, description, content, categoryId, tagIds } = req.body;

  const parsedCategoryId = categoryId ? parseInt(categoryId, 10) : undefined;

  const prompt = await promptService.updatePrompt(id, userId, {
    title,
    description,
    content,
    categoryId: parsedCategoryId,
    tagIds
  });

  res.status(200).json({
    success: true,
    message: 'Prompt updated successfully',
    data: { prompt }
  });
});

export const remove = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const userId = req.user.id; // From authMiddleware

  await promptService.deletePrompt(id, userId);

  res.status(200).json({
    success: true,
    message: 'Prompt deleted successfully',
    data: {}
  });
});

export const likeToggle = asyncHandler(async (req, res) => {
  const promptId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  const result = await toggleLike(promptId, userId);
  
  res.status(200).json({
    success: true,
    message: result.liked ? 'Prompt liked successfully' : 'Prompt unliked successfully',
    data: result
  });
});

export const bookmarkToggle = asyncHandler(async (req, res) => {
  const promptId = parseInt(req.params.id, 10);
  const userId = req.user.id;

  const result = await toggleBookmark(promptId, userId);

  res.status(200).json({
    success: true,
    message: result.bookmarked ? 'Prompt bookmarked successfully' : 'Prompt bookmark removed successfully',
    data: result
  });
});
