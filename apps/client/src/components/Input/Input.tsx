import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
  error?: ReactNode;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, id, type = 'text', error, ...props }, ref) => {
    return (
      <div>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          type={type}
          ref={ref}
          className="w-full border px-3 py-2 rounded"
          {...props}
        />
        {error && <p className="mt-1 text-red-500 text-sm">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
