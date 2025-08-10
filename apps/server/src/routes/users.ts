import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';
import { requireAuth } from '@/middleware/auth';
import type { UsersGetResponse, UserWithCountsWire } from '@shared/types/api';

const usersRouter = Router();
const prisma = new PrismaClient();

usersRouter.get('/', requireAuth, async (_req, res) => {
  try {
    // Fetch all users (omit sensitive) in parallel with aggregate counts
    const [users, projectCounts, taskCounts] = await Promise.all([
      prisma.user.findMany({
        omit: { passwordHash: true },
      }),
      prisma.project.groupBy({
        by: ['ownerUserId'],
        _count: { _all: true },
      }),
      prisma.task.groupBy({
        by: ['assigneeUserId'],
        _count: { _all: true },
      }),
    ]);

    // Index counts by userId for quick lookup
    const projectCountByUser = new Map(
      projectCounts.map((row) => [row.ownerUserId, row._count._all]),
    );
    const taskCountByUser = new Map(taskCounts.map((row) => [row.assigneeUserId, row._count._all]));

    // Attach counts on the wire (does not mutate DB shape)
    const enriched: UserWithCountsWire[] = users.map((u) => ({
      ...u,
      projectCount: projectCountByUser.get(u.userId) ?? 0,
      taskCount: taskCountByUser.get(u.userId) ?? 0,
    }));

    const body: UsersGetResponse = { users: enriched };
    res.json(body);
  } catch (err) {
    console.error('[GET /users] Failed to fetch users:', err);
    res.status(500).json({ error: 'Unable to fetch users' });
  }
});

export { usersRouter };
