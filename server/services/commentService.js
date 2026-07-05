import prisma from '../config/db.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';

export const createComment = async (promptId, userId, commentText) => {
  // Check prompt existence
  const prompt = await prisma.prompt.findUnique({ where: { id: promptId } });
  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  return await prisma.comment.create({
    data: {
      comment: commentText,
      userId,
      promptId
    },
    include: {
      user: { select: { id: true, name: true, email: true } }
    }
  });
};

export const getCommentsByPromptId = async (promptId) => {
  const prompt = await prisma.prompt.findUnique({ where: { id: promptId } });
  if (!prompt) {
    throw new NotFoundError('Prompt not found');
  }

  return await prisma.comment.findMany({
    where: { promptId },
    include: {
      user: { select: { id: true, name: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
};

export const deleteComment = async (commentId, userId) => {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) {
    throw new NotFoundError('Comment not found');
  }

  // Only the comment author can delete it
  if (comment.userId !== userId) {
    throw new ForbiddenError('You are not authorized to delete this comment');
  }

  return await prisma.comment.delete({
    where: { id: commentId }
  });
};
