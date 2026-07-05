import * as authService from '../services/authService.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, bio } = req.body;
  const user = await authService.registerUser({ name, email, password, bio });

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: { user }
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser({ email, password });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, token }
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  // req.user is set by the authMiddleware
  const user = await authService.getUserById(req.user.id);

  res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully',
    data: { user }
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { name, bio } = req.body;
  const user = await authService.updateProfile(userId, { name, bio });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user }
  });
});
