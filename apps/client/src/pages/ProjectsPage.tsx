import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import { toast } from 'react-toastify';
import { ProjectsAPI } from '@/lib/api/projects';
import type { ProjectInput, ProjectWire } from '@shared/types/api';
import { ProjectModal, ProjectsTable } from '@/components/ProjectsTable';
import { ConfirmModal } from '@/components/Modal';
import { Button } from '@/components/Button';

type Mode = 'create' | 'edit';

export const ProjectsPage = () => {
  const [projects, setProjects] = useState<ProjectWire[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('create');
  const [selected, setSelected] = useState<ProjectWire | null>(null);
  const [isConfirmDeleteModalOpen, setIsConfirmDeleteModalOpen] = useState(false);

  const { user } = useSession();
  const canModify = user?.role === 'Admin';

  const load = async () => {
    try {
      const list = await ProjectsAPI.getProjects();
      setProjects(list);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
      setProjects([]);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreateProjectModal = () => {
    setMode('create');
    setSelected(null);
    setIsProjectModalOpen(true);
  };
  const openEditProjectModal = (p: ProjectWire) => {
    setMode('edit');
    setSelected(p);
    setIsProjectModalOpen(true);
  };
  const openDeleteProjectModal = (p: ProjectWire) => {
    setSelected(p);
    setIsConfirmDeleteModalOpen(true);
  };
  const closeUpsertProjectModal = () => setIsProjectModalOpen(false);
  const closeConfirmDeleteProjectModal = () => {
    setIsConfirmDeleteModalOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (!selected) {
      return;
    }
    try {
      const isDeleted = await ProjectsAPI.deleteProject(selected.projectId);
      if (!isDeleted) {
        throw new Error('Could not delete project');
      }
      toast.success('Project deleted');
      closeConfirmDeleteProjectModal();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleUpsertConfirm = async ({ mode, input }: { mode: Mode; input: ProjectInput }) => {
    try {
      if (mode === 'create') {
        await ProjectsAPI.createProject(input);
        toast.success('Project created');
      } else if (mode === 'edit' && selected) {
        await ProjectsAPI.updateProject(selected.projectId, input);
        toast.success('Project updated');
      }
      closeUpsertProjectModal();
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  if (error) {
    return (
      <div className="space-y-4">
        <div className="card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Projects</h1>
          </div>
          <div className="text-red-600">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="space-y-4">
        <div className="card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Projects</h1>
          </div>
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Projects</h1>
          {canModify && <Button onClick={openCreateProjectModal}>New Project</Button>}
        </div>

        <ProjectsTable
          data={projects}
          onEdit={openEditProjectModal}
          onDelete={openDeleteProjectModal}
          canModify={canModify}
        />
      </div>

      <ConfirmModal
        open={isConfirmDeleteModalOpen}
        title="Delete Project"
        message={`Are you sure you want to delete ${selected?.name ?? 'this project'}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={closeConfirmDeleteProjectModal}
      />
      <ProjectModal
        isOpen={isProjectModalOpen}
        mode={mode}
        project={selected}
        onCancel={closeUpsertProjectModal}
        onConfirm={handleUpsertConfirm}
      />
    </div>
  );
};
