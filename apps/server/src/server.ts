import express from 'express';
import cors from 'cors';
import session from 'express-session';
import { apiRouter } from './apiRouter';
import { getTimeInMs, isProd } from '@/utils';

export const getApp = () => {
  const app = express();

  const ONE_DAY = getTimeInMs({
    days: 1,
  });

  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'dev-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: isProd,
        httpOnly: true,
        maxAge: ONE_DAY,
      },
    }),
  );

  console.log('CORS origin (server):', `http://localhost:${process.env.VITE_CLIENT_PORT}`);

  app.use(
    cors({
      origin: `http://localhost:${process.env.VITE_CLIENT_PORT}`,
      credentials: true,
    }),
  );
  app.use(express.json());

  app.use('/api', apiRouter);

  return app;
};
