import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { ProjectInput, ProjectWire } from '@shared/types/api';
import type { UserWithCountsWire } from '@shared/types/api';
import { UsersAPI } from '@/lib/api/users';
import { FormModal } from '@/components/Modal';

type Mode = 'create' | 'edit';

interface ProjectModalProps {
  isOpen: boolean;
  mode: Mode;
  project: ProjectWire | null;
  onCancel: () => void;
  onConfirm: (payload: { mode: Mode; input: ProjectInput }) => Promise<void> | void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  mode,
  project,
  onCancel,
  onConfirm,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<ProjectInput>({
    defaultValues: { name: '', description: '' },
  });

  const [admins, setAdmins] = useState<UserWithCountsWire[]>([]);
  const [isAdminsLoading, setIsAdminsLoading] = useState(false);
  const [hasAdminsError, setHasAdminsError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'edit' && project) {
      reset({
        name: project.name,
        description: project.description ?? '',
        ownerUserId: project.ownerUserId,
      });
    } else if (mode === 'create') {
      reset({ name: '', description: '' });
    }

    // Fetch admins only when editing and the modal is open
    if (isOpen && mode === 'edit') {
      let cancelled = false;
      (async () => {
        try {
          setIsAdminsLoading(true);
          setHasAdminsError(null);
          const users = await UsersAPI.getUsers();
          const adminsOnly = users.filter((u) => u.role === 'Admin');
          if (!cancelled) {
            setAdmins(adminsOnly);
          }
        } catch (e) {
          if (!cancelled)
            setHasAdminsError(e instanceof Error ? e.message : 'Failed to load admins');
        } finally {
          if (!cancelled) setIsAdminsLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }
  }, [mode, project, reset, isOpen]);

  return (
    <FormModal
      isOpen={isOpen}
      title={mode === 'create' ? 'New Project' : 'Edit Project'}
      onCancel={onCancel}
      onSubmit={handleSubmit((values) => onConfirm({ mode, input: values }))}
      disabled={isSubmitting}
    >
      <div>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <input
          className="w-full rounded border px-3 py-2"
          {...register('name', { required: 'Name is required' })}
        />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          className="w-full rounded border px-3 py-2"
          rows={4}
          {...register('description')}
        />
      </div>
      {mode === 'edit' ? (
        <div>
          <label className="mb-1 block text-sm font-medium">Owner</label>
          {hasAdminsError ? (
            <p className="text-sm text-red-600">{hasAdminsError}</p>
          ) : (
            <select
              className="w-full rounded border px-3 py-2 disabled:opacity-50"
              disabled={isAdminsLoading}
              {...register('ownerUserId', { required: true })}
            >
              {isAdminsLoading ? (
                <option>Loading admins...</option>
              ) : (
                admins.map((u) => (
                  <option key={u.userId} value={u.userId}>
                    {u.firstName} {u.lastName} ({u.email})
                  </option>
                ))
              )}
            </select>
          )}
        </div>
      ) : null}
    </FormModal>
  );
};
