import { useTask } from '@/hooks/useTask';
import type { TaskWire } from '@shared/types/api';
import { memo } from 'react';
import { initials } from '@/lib/utils';
import { Button } from '@/components/Button';

interface TaskCardProps {
  task: TaskWire;
  disabled?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = memo(({ task, disabled }) => {
  const { openEdit, openView, canModify, openDelete, isDeleting } = useTask();
  const { title, assignee } = task;

  return (
    <div
      className={[
        'rounded-md border p-2 shadow-sm bg-white hover:shadow-md transition-shadow flex items-center justify-between gap-2',
        disabled ? 'opacity-60 pointer-events-none' : 'cursor-pointer',
      ].join(' ')}
      onClick={() => {
        if (disabled) {
          return;
        }
        if (canModify) {
          openEdit(task);
        } else {
          openView(task);
        }
      }}
      role={canModify ? 'button' : 'group'}
      aria-disabled={disabled}
      title={title}
    >
      <h4 className="font-medium text-sm leading-snug truncate max-w-[75%]">{title}</h4>
      <div className="flex items-center gap-2">
        <div
          className="flex items-center justify-center rounded-full w-7 h-7 bg-gray-100 text-gray-700 text-xs font-semibold border"
          title={`${assignee.firstName} ${assignee.lastName}`}
        >
          {assignee
            ? initials({ firstName: assignee.firstName, lastName: assignee.lastName })
            : '?'}
        </div>
        {canModify ? (
          <Button
            type="button"
            variant="none"
            title="Delete task"
            aria-label="Delete task"
            disabled={!!disabled || isDeleting}
            onClick={(e) => {
              e.stopPropagation();
              if (disabled) {
                return;
              }
              openDelete(task);
            }}
          >
            🗑️
          </Button>
        ) : null}
      </div>
    </div>
  );
});

TaskCard.displayName = 'TaskCard';
