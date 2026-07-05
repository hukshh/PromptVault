import * as tagService from '../services/tagService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const tags = await tagService.getAllTags();
  res.status(200).json({
    success: true,
    message: 'Tags retrieved successfully',
    data: { tags }
  });
});

export const getById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const tag = await tagService.getTagById(id);
  res.status(200).json({
    success: true,
    message: 'Tag retrieved successfully',
    data: { tag }
  });
});

export const create = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const tag = await tagService.createTag({ name });
  res.status(201).json({
    success: true,
    message: 'Tag created successfully',
    data: { tag }
  });
});

export const update = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name } = req.body;
  const tag = await tagService.updateTag(id, { name });
  res.status(200).json({
    success: true,
    message: 'Tag updated successfully',
    data: { tag }
  });
});

export const remove = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await tagService.deleteTag(id);
  res.status(200).json({
    success: true,
    message: 'Tag deleted successfully',
    data: {}
  });
});
