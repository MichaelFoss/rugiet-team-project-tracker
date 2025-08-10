import { AuthAPI } from '@/lib/api/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import type { SessionUser } from '@shared/types/user';

type Session = {
  user: SessionUser | null;
  isLoading: boolean;
  fetchCurrentUser: () => Promise<SessionUser | null>;
  login: (email: string, password: string) => Promise<SessionUser | null>;
  logout: () => Promise<boolean>;
};

const SessionContext = createContext<Session>({
  user: null,
  isLoading: true,
  fetchCurrentUser: async () => null,
  login: async () => null,
  logout: async () => false,
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = async () => {
    const { user } = await AuthAPI.getSession();
    setUser(user);
    return user;
  };

  const login = async (email: string, password: string): Promise<SessionUser | null> => {
    const { user } = await AuthAPI.login(email, password);
    setUser(user);
    // We need to do another round-trip to sync the session cookie
    // between the server and the client. This seems redundant
    // and dumb, but in lieu of more time to investigate,
    // this is a good-enough workaround.
    await fetchCurrentUser();
    return user;
  };

  const logout = async () => {
    const isLoggedOut = await AuthAPI.logout();
    setUser(null);
    return isLoggedOut;
  };

  useEffect(() => {
    let cancelled = false;

    async function fetchUser() {
      console.log('fetching user');
      await fetchCurrentUser();
      if (!cancelled) {
        setIsLoading(false);
      }
    }

    fetchUser();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SessionContext.Provider value={{ user, isLoading, fetchCurrentUser, login, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
