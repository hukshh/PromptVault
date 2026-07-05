import * as categoryService from '../services/categoryService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const getAll = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories();
  res.status(200).json({
    success: true,
    message: 'Categories retrieved successfully',
    data: { categories }
  });
});

export const getById = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const category = await categoryService.getCategoryById(id);
  res.status(200).json({
    success: true,
    message: 'Category retrieved successfully',
    data: { category }
  });
});

export const create = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const category = await categoryService.createCategory({ name, description });
  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: { category }
  });
});

export const update = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { name, description } = req.body;
  const category = await categoryService.updateCategory(id, { name, description });
  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    data: { category }
  });
});

export const remove = asyncHandler(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  await categoryService.deleteCategory(id);
  res.status(200).json({
    success: true,
    message: 'Category deleted successfully',
    data: {}
  });
});
