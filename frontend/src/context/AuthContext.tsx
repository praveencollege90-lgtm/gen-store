import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, getToken, SESSION_EXPIRED } from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  /** True until the saved login has been checked with the server. */
  checking: boolean;
  isLoggedIn: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (details: { name: string; email: string; phone: string; password: string }) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(Boolean(getToken()));

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.error('Your session has ended. Please log in again.');
    };
    window.addEventListener(SESSION_EXPIRED, onExpired);
    if (getToken()) {
      api<{ user: User }>('/auth/verify-token')
        .then((data) => setUser(data.user))
        .catch(() => {}) // an expired login is handled above
        .finally(() => setChecking(false));
    }
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired);
  }, []);

  const startSession = async (path: string, body: unknown) => {
    localStorage.removeItem('token');
    const data = await api<{ token: string; user: User }>(path, { method: 'POST', body });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        checking,
        isLoggedIn: Boolean(user),
        isAdmin: user?.role === 'admin',
        login: (email, password) => startSession('/auth/login', { email, password }),
        signup: (details) => startSession('/auth/register', details),
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
