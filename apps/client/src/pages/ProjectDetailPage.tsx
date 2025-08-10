import { toast } from 'react-toastify';
import { TasksAPI } from '@/lib/api/tasks';
import type { TaskCreateInput, TaskStatus, TaskUpdateInput, TaskWire } from '@shared/types/api';
import { TaskColumn, TaskModal } from '@/components/TaskBoard';
import { TaskViewModal } from '@/components/TaskBoard/TaskViewModal';
import { ConfirmModal } from '@/components/Modal';
import { useParams } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ProjectsAPI } from '@/lib/api/projects';
import type { ProjectWire } from '@shared/types/api';
import { useTask } from '@/hooks/useTask';
import { DragDropContext, type DropResult } from 'react-beautiful-dnd';
import { useSession } from '@/hooks/useSession';
import { Button, LinkButton } from '@/components/Button';

export const ProjectDetailPage = () => {
  const { user } = useSession();
  const { projectId } = useParams<{ projectId: string }>();
  const { openCreate, isTaskModalOpen, mode, selectedTask, close, canModify } = useTask();

  const [project, setProject] = useState<ProjectWire | null>(null);
  const [isLoading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) {
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const p = await ProjectsAPI.getProject(projectId);
        if (!cancelled) {
          setProject(p);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to load project');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const columns = useMemo<{ status: TaskStatus; title: string }[]>(
    () => [
      { status: 'ToDo', title: 'To Do' },
      { status: 'Active', title: 'Active' },
      { status: 'Done', title: 'Done' },
    ],
    [],
  );

  const canDragTask = useCallback(
    (t: TaskWire): boolean => {
      if (!user) {
        return false;
      }
      if (user.role === 'Admin') {
        return true;
      }
      return t.assignee?.userId === user.userId;
    },
    [user],
  );

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // No destination, or dropped outside lists
    if (!destination) {
      return;
    }

    // Same column (status) -> we don't support reordering yet
    if (destination.droppableId === source.droppableId) {
      return;
    }

    // Find the task being moved
    const task = project?.tasks.find((t) => t.taskId === draggableId);
    if (!task) {
      return;
    }

    // Permission gate
    if (!canDragTask(task)) {
      // A toast seems a little much, but we can always have one here
      // toast.info("You don't have permission to move this task.");
      return;
    }

    // New status is the destination droppableId
    const newStatus = destination.droppableId as TaskStatus;

    try {
      if (!projectId) {
        throw new Error('Missing projectId');
      }

      await TasksAPI.updateTaskStatus(task.taskId, newStatus);

      // Refetch to reflect the new status column
      const p = await ProjectsAPI.getProject(projectId);
      setProject(p);

      // Again, overkill for every moved task
      // toast.success('Task moved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to move task');
    }
  };

  const tasksByStatus = useMemo<Record<TaskStatus, TaskWire[]>>(() => {
    const grouped: Record<TaskStatus, TaskWire[]> = { ToDo: [], Active: [], Done: [] };
    for (const t of project?.tasks ?? []) {
      grouped[t.status].push(t);
    }
    return grouped;
  }, [project?.tasks]);

  const handleTaskConfirm = async (
    payload:
      | {
          mode: 'create';
          input: TaskCreateInput;
        }
      | {
          mode: 'edit';
          input: TaskUpdateInput;
        },
  ) => {
    try {
      if (!projectId) {
        throw new Error('Missing projectId');
      }
      if (payload.mode === 'create') {
        await TasksAPI.createTask(payload.input);
        toast.success('Task created');
      } else if (payload.mode === 'edit' && selectedTask) {
        await TasksAPI.updateTask(selectedTask.taskId, payload.input);
        toast.success('Task updated');
      }
      close();
      // reload project to reflect changes
      const p = await ProjectsAPI.getProject(projectId);
      setProject(p);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  const { isConfirmDeleteModalOpen, deleteTarget, closeDelete, deleteTask } = useTask();

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !projectId) {
      return;
    }
    try {
      await deleteTask(deleteTarget.taskId);
      const p = await ProjectsAPI.getProject(projectId);
      setProject(p);
      toast.success('Task deleted');
      closeDelete();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <LinkButton to="/projects" variant="white">
                Back
              </LinkButton>
              <h1 className="text-xl font-semibold">Project</h1>
            </div>
          </div>
          <div>Loading…</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <LinkButton to="/projects" variant="white">
                Back
              </LinkButton>
              <h1 className="text-xl font-semibold">Project</h1>
            </div>
          </div>
          <div className="text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LinkButton to="/projects" variant="white">
            Back
          </LinkButton>
          <h1 className="text-xl font-semibold">
            {project?.name ?? 'Project'}
            {project?.projectId ? (
              <span className="ml-2 text-gray-400 text-sm">#{project.projectId}</span>
            ) : null}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {canModify && <Button onClick={openCreate}>New Task</Button>}
        </div>
      </div>
      {project?.description ? <p className="text-sm text-gray-600">{project.description}</p> : null}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {columns.map((c) => (
            <TaskColumn
              key={c.status}
              title={c.title}
              status={c.status}
              tasks={tasksByStatus[c.status]}
              canDragTask={canDragTask}
            />
          ))}
        </div>
      </DragDropContext>
      {canModify && mode !== 'view' ? (
        <TaskModal
          projectId={projectId}
          task={selectedTask}
          isOpen={isTaskModalOpen}
          mode={mode}
          onCancel={close}
          onConfirm={handleTaskConfirm}
        />
      ) : (
        <TaskViewModal isOpen={isTaskModalOpen} task={selectedTask} onClose={close} />
      )}
      <ConfirmModal
        open={isConfirmDeleteModalOpen}
        title="Delete Task"
        message={`Are you sure you want to delete “${deleteTarget?.title ?? 'this task'}”? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleConfirmDelete}
        onCancel={closeDelete}
      />
    </div>
  );
};
