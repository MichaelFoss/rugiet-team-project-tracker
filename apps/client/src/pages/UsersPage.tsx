import React, { useEffect, useState } from 'react';
import type { User } from '@shared/prisma/client';
import { UsersTable } from '@/components/UsersTable/UsersTable';
import { useSession } from '@/hooks/useSession';
import { UsersAPI } from '@/lib/api/users';

const UsersPage: React.FC = () => {
  const { user, isLoading } = useSession();
  const [users, setUsers] = useState<User[] | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const fetchedUsers = await UsersAPI.getUsers();
        console.log(fetchedUsers);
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
  console.log(users);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <UsersTable data={users ?? []} />
    </div>
  );
};

export default UsersPage;
