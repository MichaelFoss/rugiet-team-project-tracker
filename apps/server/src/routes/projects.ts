import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';

const projectsRouter = Router();
const prisma = new PrismaClient();

projectsRouter.get('/', requireAuth, async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ projects });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

projectsRouter.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // This should never happen as the requireAuth middleware
    // ensures proper authentication; it's just for type safety
    if (!req.session.userId) {
      return res.status(400).json({ error: 'Must be logged in' });
    }

    const newProject = await prisma.project.create({
      data: {
        name,
        description,
        ownerUserId: req.session.userId,
      },
    });

    res.status(201).json({ project: newProject });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

projectsRouter.patch('/:projectId', requireAuth, requireAdmin, async (req, res) => {
  const { projectId } = req.params;
  const { name, description } = req.body;

  try {
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const updatedProject = await prisma.project.update({
      where: { projectId },
      data: { name, description },
    });

    res.json({ project: updatedProject });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project' });
  }
});

projectsRouter.delete('/:projectId', requireAuth, requireAdmin, async (req, res) => {
  const { projectId } = req.params;

  try {
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    await prisma.project.delete({
      where: { projectId },
    });

    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

export { projectsRouter };
