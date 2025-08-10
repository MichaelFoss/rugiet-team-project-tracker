import { Button, type ButtonProps } from './Button';

interface MobileToggleButtonProps extends ButtonProps {
  isMobileOpen: boolean;
  onClick: () => void;
}

export const MobileToggleButton: React.FC<MobileToggleButtonProps> = ({
  isMobileOpen,
  onClick,
}) => {
  return (
    <Button
      type="button"
      variant="none"
      className="inline-flex items-center rounded p-2 hover:bg-gray-100 md:hidden"
      aria-label="Toggle navigation"
      aria-expanded={isMobileOpen}
      onClick={onClick}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 7h16M4 12h16M4 17h16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </Button>
  );
};
