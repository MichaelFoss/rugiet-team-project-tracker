import React from 'react';
import type { TaskWire } from '@shared/types/api';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/Button';
import { initials } from '@/lib/utils';

interface TaskViewModalProps {
  isOpen: boolean;
  task: TaskWire | null;
  onClose: () => void;
}

function formatDate(iso?: string): string {
  if (!iso) {
    return '';
  }
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleString();
}

export const TaskViewModal: React.FC<TaskViewModalProps> = ({ isOpen, task, onClose }) => {
  const assigneeName = task ? `${task.assignee.firstName} ${task.assignee.lastName}` : '';

  return (
    <Modal isOpen={isOpen} title="Task Details" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{task?.title || ''}</h3>
          {task?.description ? (
            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{task.description}</p>
          ) : (
            <p className="mt-2 text-sm text-gray-500">No description.</p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <div className="text-xs font-medium uppercase tracking-wide text-gray-500">Status</div>
            <div className="inline-flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-gray-400" aria-hidden="true" />
              <span className="text-sm text-gray-800">{task?.status || ''}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Assignee
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-700">
                {initials(task?.assignee)}
              </div>
              <div className="text-sm text-gray-800">
                <div>{assigneeName}</div>
                <div className="text-gray-500">{task?.assignee?.email || ''}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <div className="text-xs font-medium uppercase tracking-wide text-gray-500">Created</div>
            <div className="text-sm text-gray-800">
              {task?.createdAt ? formatDate(task.createdAt) : ''}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium uppercase tracking-wide text-gray-500">Updated</div>
            <div className="text-sm text-gray-800">
              {task?.updatedAt ? formatDate(task.updatedAt) : ''}
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full justify-end">
        <Button onClick={onClose} aria-label="Close task details">
          Close
        </Button>
      </div>
    </Modal>
  );
};
