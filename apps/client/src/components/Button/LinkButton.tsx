import { Link, type LinkProps } from 'react-router-dom';
import { getButtonClassNames } from './internal/getButtonClassNames';
import type { ButtonVariants } from './internal/types';

export interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariants;
  className?: string;
  children: React.ReactNode;
}

export const LinkButton: React.FC<LinkButtonProps> = ({
  to,
  variant = 'blue',
  className = '',
  children,
  ...rest
}) => {
  return (
    <Link to={to} className={getButtonClassNames(variant, className)} {...rest}>
      {children}
    </Link>
  );
};
