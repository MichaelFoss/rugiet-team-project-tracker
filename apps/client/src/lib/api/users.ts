import type { UserWithCountsWire } from '@shared/types/api';
import { apiUrl } from '@/lib/api';

async function getUsers(): Promise<UserWithCountsWire[]> {
  const res = await fetch(apiUrl(`/users`), {
    method: 'GET',
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(`Failed to get users: ${res.status}`);
  }

  const data = await res.json();
  console.log({ data });

  if (data.error) {
    throw new Error(data.error);
  } else {
    return data.users;
  }
}

const UsersAPI = { getUsers };

export { UsersAPI };
