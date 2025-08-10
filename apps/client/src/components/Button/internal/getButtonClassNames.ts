import clsx from 'clsx';
import type { ButtonProps } from '../Button';

export const getButtonClassNames = (variant: ButtonProps['variant'], className: string) => {
  const classNames = [
    'rounded border px-3 py-2 inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:opacity-50',
  ];
  switch (variant) {
    case 'blue':
      classNames.push('bg-blue-600 text-white hover:bg-blue-700');
      break;
    case 'red':
      classNames.push('bg-red-600 text-white  hover:bg-red-700');
      break;
    case 'white':
      classNames.push('border-gray-300 bg-white hover:bg-gray-50');
      break;
    case 'none':
      break;
  }
  if (!!className) {
    classNames.push(className);
  }
  return clsx(classNames);
};
