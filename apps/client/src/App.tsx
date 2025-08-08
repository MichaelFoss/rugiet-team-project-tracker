import { RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { router } from '@/router';
import { SessionProvider } from '@/hooks/useSession';

function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
      <ToastContainer position="top-right" autoClose={3000} />
    </SessionProvider>
  );
}

export default App;
