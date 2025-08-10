import { useSession } from '@/hooks/useSession';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/Button';

export const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useSession();

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded shadow-lg text-center">
      <h1 className="text-3xl font-bold mb-4">Rugiet Team Project Tracker</h1>
      <p className="mb-6 text-gray-700">Manage your projects efficiently.</p>
      {!user && (
        <Button type="button" variant="blue" onClick={() => navigate('/login')}>
          Login
        </Button>
      )}
      {user && (
        <div className="space-x-4">
          <Button type="button" variant="blue" onClick={() => navigate('/projects')}>
            Projects
          </Button>
          <Button type="button" variant="blue" onClick={() => navigate('/users')}>
            Users
          </Button>
        </div>
      )}
    </div>
  );
};
