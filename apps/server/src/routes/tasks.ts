import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import type {
  TaskWire,
  UserWire,
  TasksGetResponse,
  TaskGetResponse,
  TaskPostResponse,
  TaskPatchResponse,
  TaskStatus,
  TaskCreateInput,
  TaskUpdateInput,
  TaskUpdateStatusInput,
} from '@shared/types/api';
import { Prisma } from '@shared/prisma/client';

const tasksRouter = Router();
const prisma = new PrismaClient();

// Local helper types matching our selected includes (simple include constant)
const taskInclude = {
  assignee: {
    select: {
      userId: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
    },
  },
} as const;

type TaskWithAssigneeSelected = Prisma.TaskGetPayload<{ include: typeof taskInclude }>;
type UserSelected = NonNullable<TaskWithAssigneeSelected['assignee']>;

function toUserWire(u: UserSelected): UserWire {
  return {
    userId: u.userId,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role as 'Admin' | 'Member',
  };
}

function toTaskWire(t: TaskWithAssigneeSelected): TaskWire {
  return {
    taskId: t.taskId,
    projectId: t.projectId,
    title: t.title,
    description: t.description,
    status: t.status as TaskStatus,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    assignee: toUserWire(t.assignee),
  };
}

// GET /tasks?projectId=...  — list tasks (optionally filtered by project)
tasksRouter.get('/', requireAuth, async (req, res) => {
  try {
    const { projectId } = req.query as { projectId?: string };

    const prismaTasks = await prisma.task.findMany({
      where: projectId ? { projectId } : {},
      orderBy: { createdAt: 'desc' },
      include: taskInclude,
    });

    const tasks: TaskWire[] = prismaTasks.map(toTaskWire);
    const body: TasksGetResponse = { tasks };
    res.json(body);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// GET /tasks/:taskId — single task by id
tasksRouter.get('/:taskId', requireAuth, async (req, res) => {
  const { taskId } = req.params;
  try {
    if (!taskId) return res.status(400).json({ error: 'Task ID is required' });

    const prismaTask = await prisma.task.findFirst({
      where: { taskId },
      include: taskInclude,
    });

    if (!prismaTask) return res.status(404).json({ error: 'Task not found' });

    const task: TaskWire = toTaskWire(prismaTask);
    const body: TaskGetResponse = { task };
    res.json(body);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get task' });
  }
});

// POST /tasks — create task (Admin only)
tasksRouter.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { projectId, title, description, assigneeUserId, status } = req.body as TaskCreateInput;

    if (!projectId) {
      return res.status(400).json({ error: 'projectId is required' });
    }
    if (!title) {
      return res.status(400).json({ error: 'title is required' });
    }
    if (!assigneeUserId) {
      return res.status(400).json({ error: 'assigneeUserId is required' });
    }

    const prismaTask = await prisma.task.create({
      data: {
        projectId,
        title,
        description,
        assigneeUserId,
        status,
      },
      include: taskInclude,
    });

    const task: TaskWire = toTaskWire(prismaTask);
    const body: TaskPostResponse = { task };
    res.status(201).json(body);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PATCH /tasks/:taskId — update task (Admin only)
tasksRouter.patch('/:taskId', requireAuth, requireAdmin, async (req, res) => {
  const { taskId } = req.params;
  try {
    if (!taskId) {
      return res.status(400).json({ error: 'Task ID is required' });
    }

    const { title, description, assigneeUserId, status } = req.body as TaskUpdateInput;

    if (!assigneeUserId) {
      return res.status(400).json({ error: 'assigneeUserId is required' });
    }

    const prismaTask = await prisma.task.update({
      where: { taskId },
      data: {
        title,
        description,
        assigneeUserId,
        status,
      },
      include: taskInclude,
    });

    const task: TaskWire = toTaskWire(prismaTask);
    const body: TaskPatchResponse = { task };
    res.json(body);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// PATCH /tasks/:taskId — update task status (Admin and Member)
tasksRouter.patch('/:taskId/status', requireAuth, async (req, res) => {
  const { taskId } = req.params;
  try {
    if (!taskId) {
      return res.status(400).json({ error: 'Task ID is required' });
    }

    const { status } = req.body as TaskUpdateStatusInput;
    if (!status) {
      return res.status(400).json({ error: 'status is required' });
    }

    const isAdmin = req.session.role === 'Admin';
    const where = isAdmin ? { taskId } : { taskId, assigneeUserId: req.session.userId! };

    try {
      const prismaTask = await prisma.task.update({
        where,
        data: { status },
        include: taskInclude,
      });
      const task: TaskWire = toTaskWire(prismaTask);
      const body: TaskPatchResponse = { task };
      return res.json(body);
    } catch (e: any) {
      if (e?.code === 'P2025') {
        if (isAdmin) {
          return res.status(404).json({ error: 'Task not found' });
        } else {
          return res.status(403).json({ error: 'Task does not belong to member' });
        }
      }
      throw e;
    }
  } catch {
    return res.status(500).json({ error: 'Failed to update task status' });
  }
});

// DELETE /tasks/:taskId — delete task (Admin only)
tasksRouter.delete('/:taskId', requireAuth, requireAdmin, async (req, res) => {
  const { taskId } = req.params;
  try {
    if (!taskId) return res.status(400).json({ error: 'Task ID is required' });

    await prisma.task.delete({ where: { taskId } });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export { tasksRouter };
