import type { Request, Response } from 'express';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@shared/prisma/client';

const prisma = new PrismaClient();
const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Basic validation
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Invalid request' });
  }

  try {
    const lowerCaseEmail = email.toLocaleLowerCase();
    const user = await prisma.user.findUnique({ where: { email: lowerCaseEmail } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Save to session
    req.session.userId = user.userId;
    req.session.role = user.role;

    // Respond with safe user data
    const { userId, firstName, lastName, role } = user;
    res.json({ user: { userId, firstName, lastName, email, role } });
  } catch (err) {
    console.error('[POST /login] Failed to authenticate:', err);
    res.status(500).json({ error: 'Something went wrong' });
  }
});

authRouter.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('[POST /auth/logout] Session destruction error:', err);
      return res.status(500).json({ error: 'Failed to log out' });
    }

    res.clearCookie('connect.sid');
    res.status(200).json({ message: 'Logged out successfully' });
  });
});

authRouter.get('/session', async (req: Request, res: Response) => {
  try {
    if (!req.session.userId) {
      return res.status(200).json({ user: null });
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

    if (!user) {
      return res.status(200).json({ user: null });
    }

    return res.status(200).json({ user });
  } catch (err) {
    console.error('[GET /auth/session] Failed to retrieve session:', err);
    return res.status(500).json({ error: 'Failed to retrieve session' });
  }
});

export { authRouter };
