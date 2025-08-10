import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSession } from '@/hooks/useSession';

type LoginFormValues = {
  email: string;
  password: string;
};

export const LoginPage = () => {
  const navigate = useNavigate();
  const { user, login, isLoading } = useSession();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>();

  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const redirectUrl = urlParams.get('returnTo') || '/';

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const loggedInUser = await login(values.email, values.password);
      if (loggedInUser === null) {
        throw Error('Invalid credentials');
      }
      console.log(`onSubmit: navigating to ${redirectUrl}`);
      navigate(redirectUrl);
    } catch (err) {
      toast.error('Unexpected error occurred');
    }
  };

  if (isLoading || !!user) {
    return null;
  }

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded">
      <h1 className="text-2xl mb-4 font-semibold">Login</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label>Email</label>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^@]+@[^@]+$/,
                message: 'Invalid email',
              },
            })}
            type="email"
            className="w-full border px-3 py-2 rounded"
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
        </div>

        <div>
          <label>Password</label>
          <input
            {...register('password', { required: 'Password is required' })}
            type="password"
            className="w-full border px-3 py-2 rounded"
          />
          {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded w-full"
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};
