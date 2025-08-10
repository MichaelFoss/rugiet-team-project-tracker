import { LinkButton } from '@/components/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4 bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="text-7xl mb-4">🦁</div>
      <h1 className="text-6xl font-extrabold text-red-600 mb-2">404</h1>
      <p className="text-xl font-semibold text-gray-800 mb-1">Lost in the wild...</p>
      <p className="text-gray-600 mb-8">
        Looks like this page wandered off. Let's get you back on track!
      </p>
      <LinkButton to="/">🏠 Take me home</LinkButton>
    </div>
  );
};
