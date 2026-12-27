import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/** Controls visibility only. The API must enforce authorization. */
export function RoleBasedRoute({ role }: { role: 'Admin' | 'Customer' }) {
  const { session } = useAuth();
  return session?.roles.includes(role) ? <Outlet /> : <Navigate to="/" replace />;
}
