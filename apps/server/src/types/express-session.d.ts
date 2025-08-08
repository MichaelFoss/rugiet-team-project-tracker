import 'express-session';
import type { SessionUser } from '@shared/types/user';
// import type { SessionUser } from '../../../../shared/types/user';

declare module 'express-session' {
  interface SessionData extends Partial<SessionUser> {}
}

export {};
