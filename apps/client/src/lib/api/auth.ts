import type { SessionUser } from '@shared/types/user';
import { apiUrl } from '@/lib/api';

async function login(email: string, password: string): Promise<{ user: SessionUser | null }> {
  const res = await fetch(apiUrl(`/auth/login`), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error(`Failed to login: ${res.status}`);
  }

  const data = await res.json();

  if (data.error) {
    throw new Error(data.error);
  } else {
    return data.user;
  }
}

async function logout(): Promise<boolean> {
  const res = await fetch(apiUrl(`/auth/logout`), {
    method: 'POST',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(`Failed to login: ${res.status}`);
  }

  const data = await res.json();

  if (data.error) {
    throw new Error(data.error);
  } else {
    return true;
  }
}

async function getSession(): Promise<{
  user: SessionUser | null;
}> {
  const res = await fetch(apiUrl(`/auth/session`), {
    method: 'GET',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(`Failed to get session: ${res.status}`);
  }

  return res.json();
}

const AuthAPI = { login, logout, getSession };

export { AuthAPI };
