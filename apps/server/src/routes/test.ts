import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';

const testRouter = Router();
const prisma = new PrismaClient();

testRouter.get('/ping', (_req, res) => {
  res.json({ message: 'pong' });
});

testRouter.get('/session', (req, res) => {
  // We can safely cast to a Record here
  // since we're only using session.views
  // in this test route
  const session = req.session as Record<string, any>;
  if (!session.views) {
    session.views = 1;
  } else {
    session.views++;
  }
  res.json({ views: session.views });
});

testRouter.get('/whoami', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not logged in' });
  }

  const user = await prisma.user.findUnique({
    where: { userId: req.session.userId },
    select: {
      userId: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
    },
  });

  res.json(user);
});

export { testRouter };
