import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type {
  ProjectWire,
  TaskCreateInput,
  TaskStatus,
  TaskUpdateInput,
  TaskWire,
  UserWire,
} from '@shared/types/api';
import type { TaskModalMode } from '@/hooks/useTask';
import { UsersAPI } from '@/lib/api/users';
import { FormModal } from '@/components/Modal';

interface TaskModalProps {
  isOpen: boolean;
  mode: Extract<TaskModalMode, 'create' | 'edit' | null>;
  /** For create, parent should pass the context projectId */
  projectId: string | undefined;
  /** For edit, pass the existing task */
  task: TaskWire | null;
  onCancel: () => void;
  onConfirm: (
    payload:
      | {
          mode: 'create';
          input: TaskCreateInput;
        }
      | { mode: 'edit'; input: TaskUpdateInput },
  ) => Promise<void> | void;
}

type TaskFormValues = {
  title: string;
  description: string;
  status: TaskStatus;
  assigneeUserId: string;
};

const modalTitleMap = new Map<TaskModalMode, string>([
  ['create', 'New Task'],
  ['edit', 'Edit Task'],
]);

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  mode,
  projectId,
  task,
  onCancel,
  onConfirm,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<TaskFormValues>({
    defaultValues: {
      title: '',
      description: '',
      status: 'ToDo',
      assigneeUserId: '',
    },
  });

  const [users, setUsers] = useState<UserWire[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  // Prime form state & fetch assignees list when opened
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (mode === 'edit' && task) {
      reset({
        title: task.title,
        description: task.description,
        status: task.status,
        assigneeUserId: task.assignee.userId,
      });
    } else {
      reset({ title: '', description: '', status: 'ToDo', assigneeUserId: '' });
    }

    let cancelled = false;
    (async () => {
      try {
        setIsUsersLoading(true);
        setUsersError(null);
        // Allow assignment to any user (Admin or Member)
        const list = await UsersAPI.getUsers();
        if (!cancelled) {
          setUsers(list);
        }
      } catch (e) {
        if (!cancelled) {
          setUsersError(e instanceof Error ? e.message : 'Failed to load users');
        }
      } finally {
        if (!cancelled) {
          setIsUsersLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, mode, task, reset]);

  const onCreate = useCallback(
    async (projectId: ProjectWire['projectId'], values: TaskFormValues) => {
      await onConfirm({
        mode: 'create',
        input: {
          projectId,
          title: values.title,
          description: values.description ?? '',
          status: values.status,
          assigneeUserId: values.assigneeUserId,
        },
      });
    },
    [onConfirm],
  );

  const onEdit = useCallback(
    async (taskId: TaskWire['taskId'], values: TaskFormValues) => {
      await onConfirm({
        mode: 'edit',
        input: {
          taskId: taskId,
          title: values.title,
          description: values.description ?? '',
          status: values.status,
          assigneeUserId: values.assigneeUserId,
        },
      });
    },
    [onConfirm],
  );

  const onSubmit = handleSubmit(async (values) => {
    switch (mode) {
      case 'create': {
        if (!projectId) {
          throw new Error('Missing projectId for task creation.');
        }
        await onCreate(projectId, values);
        break;
      }
      case 'edit': {
        if (!task) {
          throw new Error('Missing task for task updating.');
        }
        await onEdit(task.taskId, values);
        break;
      }
    }
  });

  const modalTitle = modalTitleMap.get(mode) || '';

  return (
    <FormModal
      isOpen={isOpen}
      title={modalTitle}
      onCancel={onCancel}
      onSubmit={onSubmit}
      disabled={isSubmitting}
    >
      <div>
        <label className="mb-1 block text-sm font-medium">Title</label>
        <input
          className="w-full rounded border px-3 py-2"
          {...register('title', { required: 'Title is required' })}
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          className="w-full rounded border px-3 py-2"
          rows={4}
          {...register('description')}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Status</label>
          <select
            className="w-full rounded border px-3 py-2"
            {...register('status', { required: true })}
          >
            <option value="ToDo">To Do</option>
            <option value="Active">Active</option>
            <option value="Done">Done</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Assignee</label>
          {usersError ? (
            <p className="text-sm text-red-600">{usersError}</p>
          ) : (
            <select
              className="w-full rounded border px-3 py-2 disabled:opacity-50"
              disabled={isUsersLoading}
              {...register('assigneeUserId', { required: 'Assignee is required' })}
            >
              <option value="" disabled>
                {isUsersLoading ? 'Loading users...' : 'Select a user'}
              </option>
              {users.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.firstName} {u.lastName} ({u.email})
                </option>
              ))}
            </select>
          )}
          {errors.assigneeUserId && (
            <p className="mt-1 text-sm text-red-600">{errors.assigneeUserId.message}</p>
          )}
        </div>
      </div>
    </FormModal>
  );
};
