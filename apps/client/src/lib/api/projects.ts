import type {
  ProjectGetResponse,
  ProjectInput,
  ProjectPatchResponse,
  ProjectPostResponse,
  ProjectsGetResponse,
  ProjectWire,
} from '@shared/types/api';
import { apiUrl } from '@/lib/api';

async function getProject(projectId: string): Promise<ProjectWire | null> {
  const res = await fetch(apiUrl(`/projects/${projectId}`), {
    method: 'GET',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(`Failed to get project: ${res.status}`);
  }

  const data: ProjectGetResponse = await res.json();

  if (data.error) {
    throw new Error(data.error);
  } else {
    return data?.project || null;
  }
}

async function getProjects(): Promise<ProjectWire[]> {
  const res = await fetch(apiUrl('/projects'), {
    method: 'GET',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(`Failed to get projects: ${res.status}`);
  }

  const data: ProjectsGetResponse = await res.json();

  if (data.error) {
    throw new Error(data.error);
  } else {
    return data.projects ?? [];
  }
}

async function createProject(input: ProjectInput): Promise<ProjectWire> {
  const res = await fetch(apiUrl('/projects'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to create project: ${res.status}`);
  }
  const data: ProjectPostResponse = await res.json();
  return data.project;
}

async function updateProject(projectId: string, input: ProjectInput): Promise<ProjectWire> {
  const res = await fetch(apiUrl(`/projects/${projectId}`), {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to update project: ${res.status}`);
  }
  const data: ProjectPatchResponse = await res.json();
  return data.project;
}

async function deleteProject(projectId: string): Promise<boolean> {
  const res = await fetch(apiUrl(`/projects/${projectId}`), {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`Failed to delete project: ${res.status}`);
  }
  return true;
}

const ProjectsAPI = { getProject, getProjects, createProject, updateProject, deleteProject };

export { ProjectsAPI };
