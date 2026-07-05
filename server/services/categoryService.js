import prisma from '../config/db.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';

export const getAllCategories = async () => {
  return await prisma.category.findMany({
    orderBy: { name: 'asc' }
  });
};

export const getCategoryById = async (id) => {
  const category = await prisma.category.findUnique({
    where: { id }
  });

  if (!category) {
    throw new NotFoundError('Category not found');
  }

  return category;
};

export const createCategory = async ({ name, description }) => {
  // Check if duplicate name exists
  const existing = await prisma.category.findUnique({
    where: { name }
  });

  if (existing) {
    throw new BadRequestError('Category with this name already exists');
  }

  return await prisma.category.create({
    data: { name, description }
  });
};

export const updateCategory = async (id, { name, description }) => {
  // Check existence
  await getCategoryById(id);

  // Check duplicate name for another category
  if (name) {
    const existing = await prisma.category.findFirst({
      where: {
        name,
        id: { not: id }
      }
    });

    if (existing) {
      throw new BadRequestError('Another category already uses this name');
    }
  }

  return await prisma.category.update({
    where: { id },
    data: { name, description }
  });
};

export const deleteCategory = async (id) => {
  await getCategoryById(id);

  // Check if prompts are linked (Referential Check since RESTRICT is applied)
  const linkedPrompts = await prisma.prompt.count({
    where: { categoryId: id }
  });

  if (linkedPrompts > 0) {
    throw new BadRequestError('Cannot delete category: active prompts are associated with it');
  }

  return await prisma.category.delete({
    where: { id }
  });
};
