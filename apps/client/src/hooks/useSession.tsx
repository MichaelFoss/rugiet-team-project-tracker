import { AuthAPI } from '@/lib/api/auth';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import type { SessionUser } from '@shared/types/user';

// Public context shape remains the same
export type Session = {
  user: SessionUser | null;
  isLoading: boolean;
  fetchCurrentUser: () => Promise<SessionUser | null>;
  login: (email: string, password: string) => Promise<SessionUser | null>;
  logout: () => Promise<boolean>;
};

// Internal reducer state & actions
type SessionState = {
  user: SessionUser | null;
  isLoading: boolean;
};

type SessionAction =
  | { type: 'INIT' }
  | { type: 'LOAD_SUCCESS'; payload: SessionUser | null }
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: SessionUser | null }
  | { type: 'LOGOUT_START' }
  | { type: 'LOGOUT_SUCCESS' };

const initialState: SessionState = { user: null, isLoading: true };

function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'INIT': {
      return { ...state, isLoading: true };
    }
    case 'LOAD_SUCCESS': {
      return { user: action.payload, isLoading: false };
    }
    case 'LOGIN_START': {
      return { ...state, isLoading: false };
    }
    case 'LOGIN_SUCCESS': {
      return { user: action.payload, isLoading: false };
    }
    case 'LOGOUT_START': {
      return { ...state, isLoading: true };
    }
    case 'LOGOUT_SUCCESS': {
      return { user: null, isLoading: false };
    }
    default: {
      return state;
    }
  }
}

const defaultSession: Session = {
  user: null,
  isLoading: true,
  fetchCurrentUser: async () => null,
  login: async () => null,
  logout: async () => false,
};

const SessionContext = createContext<Session>(defaultSession);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  const fetchCurrentUser = useCallback(async (): Promise<SessionUser | null> => {
    dispatch({ type: 'INIT' });
    try {
      const { user } = await AuthAPI.getSession();
      dispatch({ type: 'LOAD_SUCCESS', payload: user });
      return user;
    } catch {
      // On any failure, treat as logged out but not a hard error here
      dispatch({ type: 'LOAD_SUCCESS', payload: null });
      return null;
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<SessionUser | null> => {
      dispatch({ type: 'LOGIN_START' });
      try {
        // Perform login, then revalidate to pick up Set-Cookie reliably
        await AuthAPI.login(email, password);
        const { user } = await AuthAPI.getSession();
        dispatch({ type: 'LOGIN_SUCCESS', payload: user ?? null });
        return user ?? null;
      } catch {
        // Consider exposing error via toast upstream; reducer keeps API simple
        dispatch({ type: 'LOAD_SUCCESS', payload: null });
        return null;
      }
    },
    [],
  );

  const logout = useCallback(async (): Promise<boolean> => {
    dispatch({ type: 'LOGOUT_START' });
    try {
      const ok = await AuthAPI.logout();
      dispatch({ type: 'LOGOUT_SUCCESS' });
      return ok;
    } catch {
      // Even if server errors, clear local session to avoid a stuck UI
      dispatch({ type: 'LOGOUT_SUCCESS' });
      return false;
    }
  }, []);

  // Initial load
  useEffect(() => {
    void fetchCurrentUser();
  }, [fetchCurrentUser]);

  const value = useMemo<Session>(
    () => ({
      user: state.user,
      isLoading: state.isLoading,
      fetchCurrentUser,
      login,
      logout,
    }),
    [state.user, state.isLoading, fetchCurrentUser, login, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  return useContext(SessionContext);
}
