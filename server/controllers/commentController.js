import * as commentService from '../services/commentService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const create = asyncHandler(async (req, res) => {
  const promptId = parseInt(req.params.promptId, 10);
  const userId = req.user.id; // From authMiddleware
  const { comment } = req.body;

  const newComment = await commentService.createComment(promptId, userId, comment);

  res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    data: { comment: newComment }
  });
});

export const getByPrompt = asyncHandler(async (req, res) => {
  const promptId = parseInt(req.params.promptId, 10);
  const comments = await commentService.getCommentsByPromptId(promptId);

  res.status(200).json({
    success: true,
    message: 'Comments retrieved successfully',
    data: { comments }
  });
});

export const remove = asyncHandler(async (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  const userId = req.user.id; // From authMiddleware

  await commentService.deleteComment(commentId, userId);

  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully',
    data: {}
  });
});
