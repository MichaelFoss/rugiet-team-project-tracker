import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSession } from '@/hooks/useSession';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';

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
      navigate(redirectUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error occurred';
      toast.error(msg);
    }
  };

  if (isLoading || !!user) {
    return null;
  }

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded">
      <h1 className="text-2xl mb-4 font-semibold">Login</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="email"
          label="Email"
          error={errors?.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[^@]+@[^@]+$/,
              message: 'Invalid email',
            },
          })}
          type="email"
        />

        <Input
          id="password"
          label="Password"
          error={errors?.password?.message}
          {...register('password', { required: 'Password is required' })}
          type="password"
        />

        <Button type="submit" variant="blue" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Logging in...' : 'Login'}
        </Button>
      </form>
    </div>
  );
};
