import type {
  TaskWire,
  TasksGetResponse,
  TaskGetResponse,
  TaskPostResponse,
  TaskPatchResponse,
  TaskStatus,
  TaskCreateInput,
} from '@shared/types/api';
import { apiUrl } from '@/lib/api';

// Fetch all tasks for a given project
async function getTasksByProject(projectId: string): Promise<TaskWire[]> {
  const res = await fetch(apiUrl(`/tasks?projectId=${encodeURIComponent(projectId)}`), {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`Failed to get tasks: ${res.status}`);
  }
  const data: TasksGetResponse = await res.json();
  if ((data as any).error) {
    throw new Error((data as any).error);
  }
  return data.tasks ?? [];
}

// Fetch a single task by id
async function getTask(taskId: string): Promise<TaskWire | null> {
  const res = await fetch(apiUrl(`/tasks/${taskId}`), {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`Failed to get task: ${res.status}`);
  }
  const data: TaskGetResponse = await res.json();
  if ((data as any).error) {
    throw new Error((data as any).error);
  }
  return data.task ?? null;
}

// Create a task (assignee is required per server contract)
async function createTask(input: TaskCreateInput): Promise<TaskWire> {
  const res = await fetch(apiUrl('/tasks'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to create task: ${res.status}`);
  }
  const data: TaskPostResponse = await res.json();
  return (data as any).task as TaskWire;
}

// Update a task (partial fields; if assignee provided it must include userId)
async function updateTask(
  taskId: string,
  input: {
    title?: string;
    description?: string; // empty string allowed
    status?: TaskStatus;
    assignee?: { userId: string }; // providing assignee requires userId
  },
): Promise<TaskWire> {
  const res = await fetch(apiUrl(`/tasks/${taskId}`), {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to update task: ${res.status}`);
  }
  const data: TaskPatchResponse = await res.json();
  return (data as any).task as TaskWire;
}

async function updateTaskStatus(taskId: string, status: TaskStatus): Promise<TaskWire> {
  const res = await fetch(apiUrl(`/tasks/${taskId}/status`), {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw new Error(`Failed to update task status: ${res.status}`);
  }
  const data: TaskPatchResponse = await res.json();
  return (data as any).task as TaskWire;
}

async function deleteTask(taskId: string): Promise<boolean> {
  const res = await fetch(apiUrl(`/tasks/${taskId}`), {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`Failed to delete task: ${res.status}`);
  }
  return true;
}

export const TasksAPI = {
  getTasksByProject,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
