import prisma from '../config/db.js';
import { NotFoundError } from '../utils/errors.js';

export const toggleLike = async (promptId, userId) => {
  // Check prompt existence
  const prompt = await prisma.prompt.findUnique({ where: { id: promptId } });
  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  // Find existing like
  const existingLike = await prisma.like.findUnique({
    where: {
      userId_promptId: {
        userId,
        promptId
      }
    }
  });

  if (existingLike) {
    // Unlike
    await prisma.like.delete({
      where: { id: existingLike.id }
    });
    return { liked: false };
  } else {
    // Like
    await prisma.like.create({
      data: {
        userId,
        promptId
      }
    });
    return { liked: true };
  }
};
