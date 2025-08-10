import { getButtonClassNames } from './internal/getButtonClassNames';
import type { ButtonVariants } from './internal/types';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariants;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'blue',
  className = '',
  ...rest
}) => {
  return (
    <button className={getButtonClassNames(variant, className)} {...rest}>
      {children}
    </button>
  );
};
