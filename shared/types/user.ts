export type SessionUser = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'Admin' | 'Member';
};
