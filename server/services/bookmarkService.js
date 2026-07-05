import prisma from '../config/db.js';
import { NotFoundError } from '../utils/errors.js';

export const toggleBookmark = async (promptId, userId) => {
  // Check prompt existence
  const prompt = await prisma.prompt.findUnique({ where: { id: promptId } });
  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  // Find existing bookmark
  const existingBookmark = await prisma.bookmark.findUnique({
    where: {
      userId_promptId: {
        userId,
        promptId
      }
    }
  });

  if (existingBookmark) {
    // Unbookmark
    await prisma.bookmark.delete({
      where: { id: existingBookmark.id }
    });
    return { bookmarked: false };
  } else {
    // Bookmark
    await prisma.bookmark.create({
      data: {
        userId,
        promptId
      }
    });
    return { bookmarked: true };
  }
};
