import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { API_BASE } from '../config';

export interface AuthUser {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
}

/**
 * Who is logged in, for the header. Reads the token the login page stores
 * and asks the API whose it is. Re-checks on every route change, so the
 * header updates right after logging in.
 */
export function useAuth() {
  const location = useLocation();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  useEffect(() => {
    const current = localStorage.getItem('token');
    setToken(current);
    if (!current) {
      setUser(null);
      return;
    }
    let cancelled = false;
    fetch(`${API_BASE}/auth/verify-token`, {
      headers: { Authorization: `Bearer ${current}` },
    })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          setUser(null);
          return;
        }
        const data = await res.json();
        setUser(data.user ?? {});
      })
      .catch(() => {
        // Server unreachable: keep the token, show a generic account.
        if (!cancelled) setUser({});
      });
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return { user, isLoggedIn: Boolean(token), isAdmin: user?.role === 'admin', logout };
}
