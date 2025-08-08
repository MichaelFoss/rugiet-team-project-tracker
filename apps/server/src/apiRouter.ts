import express from 'express';

import { testRouter } from './routes/test';
import { authRouter } from './routes/auth';
import { projectsRouter } from './routes/projects';
import { tasksRouter } from './routes/tasks';
import { usersRouter } from './routes/users';

const apiRouter = express();

apiRouter.use('/test', testRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/projects', projectsRouter);
apiRouter.use('/tasks', tasksRouter);
apiRouter.use('/users', usersRouter);

export { apiRouter };
