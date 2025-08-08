import type { Request, Response, NextFunction } from 'express';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session?.role !== 'Admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

export function requireMember(req: Request, res: Response, next: NextFunction) {
  if (req.session?.role !== 'Member') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}
