import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import { useSession } from '@/hooks/useSession';
import type { TaskWire } from '@shared/types/api';
import { TasksAPI } from '@/lib/api/tasks';

export type TaskModalMode = 'create' | 'edit' | 'view' | null;

type State = {
  isTaskModalOpen: boolean;
  mode: TaskModalMode;
  selectedTask: TaskWire | null;
  isConfirmDeleteModalOpen: boolean;
  deleteTarget: TaskWire | null;
  isDeleting: boolean;
};

type Action =
  | { type: 'OPEN_CREATE' }
  | { type: 'OPEN_EDIT'; task: TaskWire }
  | { type: 'OPEN_VIEW'; task: TaskWire }
  | { type: 'CLOSE_MODAL' }
  | { type: 'OPEN_DELETE'; task: TaskWire }
  | { type: 'CLOSE_DELETE' }
  | { type: 'DELETE_START' }
  | { type: 'DELETE_SUCCESS'; taskId: string }
  | { type: 'DELETE_FAIL' };

const initialState: State = {
  isTaskModalOpen: false,
  mode: null,
  selectedTask: null,
  isConfirmDeleteModalOpen: false,
  deleteTarget: null,
  isDeleting: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'OPEN_CREATE': {
      return { ...state, isTaskModalOpen: true, mode: 'create', selectedTask: null };
    }
    case 'OPEN_EDIT': {
      return { ...state, isTaskModalOpen: true, mode: 'edit', selectedTask: action.task };
    }
    case 'OPEN_VIEW': {
      return { ...state, isTaskModalOpen: true, mode: 'view', selectedTask: action.task };
    }
    case 'CLOSE_MODAL': {
      return { ...state, isTaskModalOpen: false, mode: null, selectedTask: null };
    }
    case 'OPEN_DELETE': {
      return { ...state, isConfirmDeleteModalOpen: true, deleteTarget: action.task };
    }
    case 'CLOSE_DELETE': {
      return { ...state, isConfirmDeleteModalOpen: false, deleteTarget: null };
    }
    case 'DELETE_START': {
      return { ...state, isDeleting: true };
    }
    case 'DELETE_SUCCESS': {
      const closingTaskModal =
        state.selectedTask && state.selectedTask.taskId === action.taskId
          ? { isTaskModalOpen: false, mode: null, selectedTask: null }
          : null;
      const closingConfirm =
        state.deleteTarget && state.deleteTarget.taskId === action.taskId
          ? { isConfirmDeleteModalOpen: false, deleteTarget: null }
          : null;
      return {
        ...state,
        isDeleting: false,
        ...(closingTaskModal ?? {}),
        ...(closingConfirm ?? {}),
      };
    }
    case 'DELETE_FAIL': {
      return { ...state, isDeleting: false };
    }
    default: {
      return state;
    }
  }
}

type TaskUIContextValue = {
  canModify: boolean;
  isTaskModalOpen: boolean;
  mode: TaskModalMode;
  selectedTask: TaskWire | null;
  isConfirmDeleteModalOpen: boolean;
  deleteTarget: TaskWire | null;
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

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const { user } = useSession();
  const canModify = user?.role === 'Admin';

  const [state, dispatch] = useReducer(reducer, initialState);

  const openCreate = useCallback(() => {
    if (!canModify) {
      return;
    }
    dispatch({ type: 'OPEN_CREATE' });
  }, [canModify]);

  const openEdit = useCallback(
    (task: TaskWire) => {
      if (!canModify) {
        return;
      }
      dispatch({ type: 'OPEN_EDIT', task });
    },
    [canModify],
  );

  const openView = useCallback((task: TaskWire) => {
    dispatch({ type: 'OPEN_VIEW', task });
  }, []);

  const close = useCallback(() => {
    dispatch({ type: 'CLOSE_MODAL' });
  }, []);

  const openDelete = useCallback(
    (task: TaskWire) => {
      if (!canModify) {
        return;
      }
      dispatch({ type: 'OPEN_DELETE', task });
    },
    [canModify],
  );

  const closeDelete = useCallback(() => {
    dispatch({ type: 'CLOSE_DELETE' });
  }, []);

  const deleteTask = useCallback(
    async (taskId: string) => {
      if (!canModify) {
        return;
      }
      dispatch({ type: 'DELETE_START' });
      try {
        await TasksAPI.deleteTask(taskId);
        dispatch({ type: 'DELETE_SUCCESS', taskId });
      } catch (err) {
        dispatch({ type: 'DELETE_FAIL' });
        throw err;
      }
    },
    [canModify],
  );

  const value = useMemo<TaskUIContextValue>(
    () => ({
      canModify,
      isTaskModalOpen: state.isTaskModalOpen,
      mode: state.mode,
      selectedTask: state.selectedTask,
      isConfirmDeleteModalOpen: state.isConfirmDeleteModalOpen,
      deleteTarget: state.deleteTarget,
      openCreate,
      openEdit,
      openView,
      close,
      openDelete,
      closeDelete,
      deleteTask,
      isDeleting: state.isDeleting,
    }),
    [
      canModify,
      state.isTaskModalOpen,
      state.mode,
      state.selectedTask,
      state.isConfirmDeleteModalOpen,
      state.deleteTarget,
      openCreate,
      openEdit,
      openView,
      close,
      openDelete,
      closeDelete,
      deleteTask,
      state.isDeleting,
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
