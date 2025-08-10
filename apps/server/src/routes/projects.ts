import { Router } from 'express';
import { PrismaClient } from '@shared/prisma/client';
import { requireAuth, requireAdmin } from '@/middleware/auth';
import type {
  ProjectGetResponse,
  ProjectsGetResponse,
  ProjectPostResponse,
  ProjectPatchResponse,
  ProjectWire,
  TaskWire,
  UserWire,
  TaskStatus,
} from '@shared/types/api';
import type {
  Project as PrismaProject,
  Task as PrismaTask,
  User as PrismaUser,
} from '@shared/prisma/client';

// Local helper types for selected relation shapes
type UserSelected = Pick<PrismaUser, 'userId' | 'email' | 'firstName' | 'lastName' | 'role'>;
type TaskWithAssigneeSelected = PrismaTask & { assignee: UserSelected };
type ProjectWithRelationsSelected = PrismaProject & {
  owner: UserSelected;
  tasks: TaskWithAssigneeSelected[];
};

const projectsRouter = Router();
const prisma = new PrismaClient();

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
    description: t.description ?? null,
    status: t.status as TaskStatus,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    assignee: toUserWire(t.assignee),
  };
}

function toProjectWire(p: ProjectWithRelationsSelected): ProjectWire {
  return {
    projectId: p.projectId,
    name: p.name,
    description: p.description ?? null,
    ownerUserId: p.ownerUserId,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    owner: toUserWire(p.owner),
    tasks: p.tasks.map(toTaskWire),
  };
}

projectsRouter.get('/', requireAuth, async (req, res) => {
  try {
    const prismaProjects = await prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        tasks: {
          include: {
            assignee: {
              select: {
                userId: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
              },
            },
          },
        },
        owner: {
          select: {
            userId: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });
    const projects: ProjectWire[] = prismaProjects.map(toProjectWire);
    const body: ProjectsGetResponse = { projects };
    res.json(body);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

projectsRouter.get('/:projectId', requireAuth, async (req, res) => {
  const { projectId } = req.params;

  try {
    if (!projectId) {
      return res.status(400).json({ error: 'Project ID is required' });
    }

    const prismaProject = await prisma.project.findFirst({
      where: { projectId },
      include: {
        tasks: {
          include: {
            assignee: {
              select: {
                userId: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
              },
            },
          },
        },
        owner: {
          select: {
            userId: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    if (!prismaProject) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const project: ProjectWire = toProjectWire(prismaProject);
    const body: ProjectGetResponse = { project };
    res.json(body);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get project' });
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

    const prismaProject = await prisma.project.create({
      data: {
        name,
        description,
        ownerUserId: req.session.userId,
      },
      include: {
        tasks: {
          include: {
            assignee: {
              select: {
                userId: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
              },
            },
          },
        },
        owner: {
          select: {
            userId: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    const project: ProjectWire = toProjectWire(prismaProject);
    const body: ProjectPostResponse = { project };
    res.status(201).json(body);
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

    const prismaProject = await prisma.project.update({
      where: { projectId },
      data: { name, description, ownerUserId: req.body.ownerUserId ?? undefined },
      include: {
        tasks: {
          include: {
            assignee: {
              select: {
                userId: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
              },
            },
          },
        },
        owner: {
          select: {
            userId: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    const project: ProjectWire = toProjectWire(prismaProject);
    const body: ProjectPatchResponse = { project };
    res.json(body);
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
