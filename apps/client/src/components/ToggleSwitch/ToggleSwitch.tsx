import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onToggle: (nextValue: boolean) => void;
  label: string;
  id: string;
  className?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onToggle,
  label,
  id,
  className = '',
}) => {
  const handleClick = () => {
    onToggle(!checked);
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggle(!checked);
    }
  };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {/* Label that reflects current state */}
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>

      {/* Switch */}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={[
          'relative inline-flex h-8 w-14 items-center rounded-full transition-colors',
          checked ? 'bg-blue-600' : 'bg-gray-300',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        ].join(' ')}
      >
        <span
          className={[
            'pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1',
          ].join(' ')}
        />
      </button>
    </div>
  );
};
