import { useSession } from '@/hooks/useSession';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const HomePage = () => {
  const navigate = useNavigate();
  const { user, logout } = useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  console.log({ user });

  const onLogout = useCallback(async () => {
    setIsLoggingOut(true);
    await logout();
  }, []);

  const onLogin = useCallback(() => {
    setIsLoggingOut(true);
    navigate('/login');
  }, []);

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded">
      <h1 className="text-2xl mb-4 font-semibold">Home</h1>
      <p>{user ? 'Logged in' : 'Logged out'}</p>
      {user === null && (
        <button
          type="button"
          onClick={onLogin}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded w-full"
        >
          Login
        </button>
      )}
      {user !== null && (
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded w-full"
        >
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </button>
      )}
    </div>
  );
};
