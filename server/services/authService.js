import bcrypt from 'bcrypt';
import prisma from '../config/db.js';
import { generateToken } from '../utils/jwt.js';
import { BadRequestError, UnauthorizedError, NotFoundError } from '../utils/errors.js';

export const registerUser = async ({ name, email, password, bio }) => {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new BadRequestError('Email is already registered');
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Create user
  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      bio
    }
  });

  // Return user without password
  const { password: _, ...safeUser } = newUser;
  return safeUser;
};

export const loginUser = async ({ email, password }) => {
  // Find user
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Check password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Generate Token
  const token = generateToken({ id: user.id, email: user.email });

  const { password: _, ...safeUser } = user;
  return { user: safeUser, token };
};

export const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          prompts: true,
          likes: true,
          bookmarks: true,
          comments: true
        }
      }
    }
  });

  if (!user) {
    throw new NotFoundError('User profile not found');
  }

  const { password: _, ...safeUser } = user;
  return safeUser;
};

export const updateProfile = async (userId, data) => {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name,
      bio: data.bio
    }
  });

  const { password: _, ...safeUser } = updatedUser;
  return safeUser;
};
