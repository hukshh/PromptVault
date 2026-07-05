import prisma from '../config/db.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors.js';

export const getAllPrompts = async ({ search, categoryId, tag, page = 1, limit = 10 }) => {
  const skip = (page - 1) * limit;
  const where = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } }
    ];
  }

  if (categoryId) {
    where.categoryId = parseInt(categoryId, 10);
  }

  if (tag) {
    where.promptTags = {
      some: {
        tag: {
          name: { equals: tag, mode: 'insensitive' }
        }
      }
    };
  }

  const [prompts, total] = await Promise.all([
    prisma.prompt.findMany({
      where,
      skip,
      take: parseInt(limit, 10),
      include: {
        user: { select: { id: true, name: true, email: true } },
        category: true,
        promptTags: { include: { tag: true } },
        _count: {
          select: {
            likes: true,
            bookmarks: true,
            comments: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.prompt.count({ where })
  ]);

  return { prompts, total, page: parseInt(page, 10), limit: parseInt(limit, 10) };
};

export const getPromptById = async (id) => {
  const prompt = await prisma.prompt.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      category: true,
      promptTags: { include: { tag: true } },
      comments: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      },
      _count: {
        select: {
          likes: true,
          bookmarks: true
        }
      }
    }
  });

  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  return prompt;
};

export const createPrompt = async ({ title, description, content, categoryId, userId, tagIds = [] }) => {
  // Verify category exists
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) {
    throw new BadRequestError('Invalid category ID');
  }

  return await prisma.$transaction(async (tx) => {
    const prompt = await tx.prompt.create({
      data: {
        title,
        description,
        content,
        categoryId,
        userId
      }
    });

    if (tagIds && tagIds.length > 0) {
      const promptTagsData = tagIds.map(tagId => ({
        promptId: prompt.id,
        tagId
      }));
      await tx.promptTag.createMany({
        data: promptTagsData
      });
    }

    return tx.prompt.findUnique({
      where: { id: prompt.id },
      include: {
        category: true,
        promptTags: { include: { tag: true } }
      }
    });
  });
};

export const updatePrompt = async (id, userId, { title, description, content, categoryId, tagIds }) => {
  const prompt = await prisma.prompt.findUnique({ where: { id } });
  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  // Authorization check: Only the prompt creator can edit it
  if (prompt.userId !== userId) {
    throw new ForbiddenError('You are not authorized to update this prompt');
  }

  if (categoryId) {
    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      throw new BadRequestError('Invalid category ID');
    }
  }

  return await prisma.$transaction(async (tx) => {
    const updatedPrompt = await tx.prompt.update({
      where: { id },
      data: {
        title,
        description,
        content,
        categoryId
      }
    });

    if (tagIds !== undefined) {
      // Delete existing associations
      await tx.promptTag.deleteMany({ where: { promptId: id } });

      // Add new tag associations
      if (tagIds.length > 0) {
        const promptTagsData = tagIds.map(tagId => ({
          promptId: id,
          tagId
        }));
        await tx.promptTag.createMany({
          data: promptTagsData
        });
      }
    }

    return tx.prompt.findUnique({
      where: { id },
      include: {
        category: true,
        promptTags: { include: { tag: true } }
      }
    });
  });
};

export const deletePrompt = async (id, userId) => {
  const prompt = await prisma.prompt.findUnique({ where: { id } });
  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  // Authorization check: Only the prompt creator can delete it
  if (prompt.userId !== userId) {
    throw new ForbiddenError('You are not authorized to delete this prompt');
  }

  return await prisma.prompt.delete({
    where: { id }
  });
};
