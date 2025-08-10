import React, { useEffect, useState } from 'react';
import type { UserWire } from '@shared/types/api';
import { UsersTable } from '@/components/UsersTable';
import { useSession } from '@/hooks/useSession';
import { UsersAPI } from '@/lib/api/users';

export const UsersPage: React.FC = () => {
  const { user, isLoading } = useSession();
  const [users, setUsers] = useState<UserWire[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const fetchedUsers = await UsersAPI.getUsers();
        setUsers(fetchedUsers);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      }
    };
    fetchUsers();
  }, []);

  if (isLoading || !user) {
    return null;
  }

  return (
    <div className="p-4">
      <div className="card p-4">
        <h1 className="text-2xl font-bold mb-4">Users</h1>
        <UsersTable data={users} />
      </div>
    </div>
  );
};
