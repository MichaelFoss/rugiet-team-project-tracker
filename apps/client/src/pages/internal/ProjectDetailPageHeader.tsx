import type { ReactNode } from 'react';
import { LinkButton } from '@/components/Button';

interface ProjectDetailPageHeaderProps {
  backTo: string;
  title: ReactNode;
  actions?: ReactNode;
}

export const ProjectDetailPageHeader: React.FC<ProjectDetailPageHeaderProps> = ({
  backTo,
  title,
  actions,
}) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <LinkButton to={backTo} variant="white">
          Back
        </LinkButton>
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-2">{actions ?? null}</div>
    </div>
  );
};
