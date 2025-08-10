import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import type { TaskWire } from '@shared/types/api';
import { TasksAPI } from '@/lib/api/tasks';

export type TaskModalMode = 'create' | 'edit' | 'view' | null;

type TaskUIContextValue = {
  // permissions
  canModify: boolean;

  // modal state
  isTaskModalOpen: boolean;
  mode: TaskModalMode;
  selectedTask: TaskWire | null;

  // delete confirm state
  isConfirmDeleteModalOpen: boolean;
  deleteTarget: TaskWire | null;

  // actions
  openCreate: () => void;
  openEdit: (task: TaskWire) => void;
  openView: (task: TaskWire) => void;
  close: () => void;
  openDelete: (task: TaskWire) => void;
  closeDelete: () => void;
  deleteTask: (taskId: string) => Promise<void>;
  isDeleting: boolean;
};

const TaskUIContext = createContext<TaskUIContextValue | undefined>(undefined);

interface TaskProviderProps {
  children: React.ReactNode;
}

/**
 * TaskProvider manages UI state for task create/edit flows on the PDP.
 * It centralizes UI+mutations for task flows on the PDP. Create/update
 * still flow through the page via `onConfirm`; delete is executed here.
 */
export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const { user } = useSession();
  const canModify = user?.role === 'Admin';

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [mode, setMode] = useState<TaskModalMode>(null);
  const [selectedTask, setSelectedTask] = useState<TaskWire | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isConfirmDeleteModalOpen, setIsConfirmDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TaskWire | null>(null);

  const openCreate = useCallback(() => {
    if (!canModify) {
      return;
    }
    setMode('create');
    setSelectedTask(null);
    setIsTaskModalOpen(true);
  }, [canModify]);

  const openEdit = useCallback(
    (task: TaskWire) => {
      if (!canModify) {
        return;
      }
      setMode('edit');
      setSelectedTask(task);
      setIsTaskModalOpen(true);
    },
    [canModify],
  );

  const openView = useCallback((task: TaskWire) => {
    setMode('view');
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsTaskModalOpen(false);
    setMode(null);
  }, []);

  const openDelete = useCallback(
    (task: TaskWire) => {
      if (!canModify) {
        return;
      }
      setDeleteTarget(task);
      setIsConfirmDeleteModalOpen(true);
    },
    [canModify],
  );

  const closeDelete = useCallback(() => {
    setIsConfirmDeleteModalOpen(false);
    setDeleteTarget(null);
  }, []);

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!canModify) {
        return;
      }
      try {
        setIsDeleting(true);
        await TasksAPI.deleteTask(taskId);
        if (selectedTask && selectedTask.taskId === taskId) {
          setSelectedTask(null);
          setIsTaskModalOpen(false);
        }
        if (deleteTarget && deleteTarget.taskId === taskId) {
          setDeleteTarget(null);
          setIsConfirmDeleteModalOpen(false);
        }
      } finally {
        setIsDeleting(false);
      }
    },
    [canModify, selectedTask, deleteTarget],
  );

  const value = useMemo<TaskUIContextValue>(
    () => ({
      canModify,
      isTaskModalOpen,
      mode,
      selectedTask,
      // delete confirm state
      isConfirmDeleteModalOpen,
      deleteTarget,
      // actions
      openCreate,
      openEdit,
      openView,
      close,
      openDelete,
      closeDelete,
      deleteTask,
      isDeleting,
    }),
    [
      canModify,
      isTaskModalOpen,
      mode,
      selectedTask,
      isConfirmDeleteModalOpen,
      deleteTarget,
      openCreate,
      openEdit,
      openView,
      close,
      openDelete,
      closeDelete,
      deleteTask,
      isDeleting,
    ],
  );

  return <TaskUIContext.Provider value={value}>{children}</TaskUIContext.Provider>;
};

export function useTask() {
  const ctx = useContext(TaskUIContext);
  if (!ctx) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return ctx;
}
