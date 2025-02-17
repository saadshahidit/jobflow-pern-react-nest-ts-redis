import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { config } from '../config';
import { ApiError } from '../types';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

function signToken(userId: string, email: string): string {
  return jwt.sign({ sub: userId, email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      const err: ApiError = new Error('Email already in use');
      err.status = 409;
      throw err;
    }

    const hashed = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
      data: { name: input.name, email: input.email, password: hashed },
      select: { id: true, email: true, name: true, createdAt: true },
    });

    const token = signToken(user.id, user.email);
    return { user, token };
  },

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });

    if (!user) {
      const err: ApiError = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const valid = await bcrypt.compare(input.password, user.password);

    if (!valid) {
      const err: ApiError = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }

    const { password: _pw, ...safeUser } = user;
    const token = signToken(user.id, user.email);
    return { user: safeUser, token };
  },

  async me(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, createdAt: true },
    });
  },
};
