import { useLocation, Navigate } from 'react-router-dom';
import { useSession } from '@/hooks/useSession';
import { createBrowserRouter } from 'react-router-dom';
import { LoginPage } from '@/pages/LoginPage';
import { HomePage } from '@/pages/HomePage';
import UsersPage from './pages/UsersPage';
import type { JSX } from 'react';

const LoginRoute = () => {
  const { user, isLoading } = useSession();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (user) {
    const params = new URLSearchParams(location.search);
    const returnTo = params.get('returnTo') || '/';
    return <Navigate to={returnTo} replace />;
  }

  return <LoginPage />;
};

const ProtectedRoute = ({ element }: { element: JSX.Element }) => {
  const { user, isLoading } = useSession();
  const location = useLocation();

  if (isLoading) {
    return null;
  }

  if (!user) {
    const returnTo = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?returnTo=${returnTo}`} replace />;
  }

  return element;
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/login',
    element: <LoginRoute />,
  },
  {
    path: '/users',
    element: <ProtectedRoute element={<UsersPage />} />,
  },
]);

export { router };
