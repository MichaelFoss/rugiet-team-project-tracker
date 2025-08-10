/**
 * Shared API wire types (no Prisma imports here).
 * These are the shapes sent over the network.
 */

// ---- User ----
export type UserWire = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'Admin' | 'Member';
};

export type UserWithCountsWire = UserWire & {
  projectCount: number;
  taskCount: number;
};

export type UsersGetResponse = {
  users: UserWithCountsWire[];
};

// ---- Task ----
export type TaskStatus = 'ToDo' | 'Active' | 'Done';

export type TaskCreateInput = {
  projectId: string;
  title: string;
  description: string;
  assigneeUserId: string;
  status: TaskStatus;
};

export type TaskUpdateInput = {
  taskId: string;
  title: string;
  description: string;
  assigneeUserId: string;
  status: TaskStatus;
};

export type TaskUpdateStatusInput = {
  taskId: string;
  status: TaskStatus;
};

export type TaskWire = {
  taskId: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  assignee: UserWire;
};

export type TasksGetResponse = { tasks: TaskWire[]; error?: string };
export type TaskGetResponse = { task: TaskWire; error?: string };
export type TaskPostResponse = { task: TaskWire };
export type TaskPatchResponse = { task: TaskWire };
export type TaskDeleteResponse = null;

// ---- Project ----
export type ProjectInput = {
  name: string;
  description?: string | null;
  ownerUserId?: string; // optional on create; server derives from session if omitted
};

export type ProjectWire = {
  projectId: string;
  name: string;
  description?: string | null;
  ownerUserId: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  owner: UserWire; // sanitized
  tasks: TaskWire[];
};

export type ProjectsGetResponse = { projects: ProjectWire[]; error?: string };
export type ProjectGetResponse = { project: ProjectWire; error?: string };
export type ProjectPostResponse = { project: ProjectWire };
export type ProjectPatchResponse = { project: ProjectWire };
export type ProjectDeleteResponse = null;
