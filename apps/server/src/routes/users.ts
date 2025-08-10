import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';
import { requireAuth } from '@/middleware/auth';

const usersRouter = Router();
const prisma = new PrismaClient();

usersRouter.get('/', requireAuth, async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      omit: {
        passwordHash: true,
      },
    });
    res.json({ users });
  } catch (err) {
    console.error('[GET /users] Failed to fetch users:', err);
    res.status(500).json({ error: 'Unable to fetch users' });
  }
});

export { usersRouter };
