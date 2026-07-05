import prisma from '../config/db.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';

export const getAllTags = async () => {
  return await prisma.tag.findMany({
    orderBy: { name: 'asc' }
  });
};

export const getTagById = async (id) => {
  const tag = await prisma.tag.findUnique({
    where: { id }
  });

  if (!tag) {
    throw new NotFoundError('Tag not found');
  }

  return tag;
};

export const createTag = async ({ name }) => {
  const normalizedName = name.trim();

  // Check unique constraints
  const existing = await prisma.tag.findUnique({
    where: { name: normalizedName }
  });

  if (existing) {
    throw new BadRequestError('Tag already exists');
  }

  return await prisma.tag.create({
    data: { name: normalizedName }
  });
};

export const updateTag = async (id, { name }) => {
  await getTagById(id);
  const normalizedName = name.trim();

  // Check unique name for another tag
  const existing = await prisma.tag.findFirst({
    where: {
      name: normalizedName,
      id: { not: id }
    }
  });

  if (existing) {
    throw new BadRequestError('Another tag already uses this name');
  }

  return await prisma.tag.update({
    where: { id },
    data: { name: normalizedName }
  });
};

export const deleteTag = async (id) => {
  await getTagById(id);
  
  // Note: prompt_tags links will be deleted automatically due to ON DELETE CASCADE settings
  return await prisma.tag.delete({
    where: { id }
  });
};
