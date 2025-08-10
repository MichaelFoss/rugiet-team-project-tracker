import { useLocation, Navigate, Outlet } from 'react-router-dom';
import { useSession } from '@/hooks/useSession';
import { createBrowserRouter } from 'react-router-dom';
import { Header } from '@/components/Header/Header';
import { HomePage, LoginPage, ProjectsPage, UsersPage } from '@/pages';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import type { JSX } from 'react';
import { NotFoundPage } from './pages/404';
import { TaskProvider } from '@/hooks/useTask';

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
    // We have to implement something like this because
    // logging a user out invalidates the session
    // and causes a returnTo to appear, even if we don't
    // want it to; this gives the option to not have it
    const suppressReturnTo = Boolean(location.state && (location.state as any).suppressReturnTo);
    if (suppressReturnTo) {
      return <Navigate to="/login" replace />;
    }
    const current = location.pathname + location.search;
    return <Navigate to={`/login?returnTo=${encodeURIComponent(current)}`} replace />;
  }
  return element;
};

const AppLayout = () => (
  <>
    <Header />
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Outlet />
    </main>
  </>
);

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/login',
        element: <LoginRoute />,
      },
      {
        path: '/projects',
        element: <ProtectedRoute element={<ProjectsPage />} />,
      },
      {
        path: '/projects/:projectId',
        element: (
          <ProtectedRoute
            element={
              <TaskProvider>
                <ProjectDetailPage />
              </TaskProvider>
            }
          />
        ),
      },
      {
        path: '/users',
        element: <ProtectedRoute element={<UsersPage />} />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

export { router };
