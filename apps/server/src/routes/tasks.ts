import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';

const tasksRouter = Router();
const prisma = new PrismaClient();

// GET all tasks
tasksRouter.get('/', requireAuth, async (req, res) => {
  try {
    const tasks = await prisma.task.findMany();
    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// POST create task
tasksRouter.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, description, status, projectId, assigneeUserId } = req.body;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        assignee: { connect: { userId: assigneeUserId } },
        project: { connect: { projectId } },
      },
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PUT update task
tasksRouter.put('/:taskId', requireAdmin, async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, status, assigneeUserId } = req.body;
    const task = await prisma.task.update({
      where: { taskId: taskId! },
      data: { title, description, status, assignee: { connect: { userId: assigneeUserId } } },
    });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE task
tasksRouter.delete('/:taskId', requireAdmin, async (req, res) => {
  try {
    const { taskId } = req.params;
    await prisma.task.delete({
      where: { taskId: taskId! },
    });
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export { tasksRouter };
