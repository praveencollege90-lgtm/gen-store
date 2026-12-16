import { ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from './shared';

// Shows its children only to a logged-in person, or only to an admin. Others
// go to the login page and come back afterwards. This is for convenience: the
// API checks the login and admin rights itself on every call.
export function RequireLogin({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { checking, isLoggedIn, isAdmin } = useAuth();
  const location = useLocation();
  const notAllowed = !checking && isLoggedIn && admin && !isAdmin;

  useEffect(() => {
    if (notAllowed) toast.error('Admin access required');
  }, [notAllowed]);

  if (checking)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  if (!isLoggedIn)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (notAllowed) return <Navigate to="/" replace />;
  return <>{children}</>;
}
