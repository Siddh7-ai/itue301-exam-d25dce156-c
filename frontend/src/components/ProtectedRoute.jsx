import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Guards routes based on authentication token and optional role restrictions.
 * Redirects unauthenticated users to "/" and unauthorized roles to "/my-appointments".
 */
function ProtectedRoute({
  children,
  allowedRoles,
  requiredRole,
  unauthorizedRedirect = '/my-appointments',
}) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  const permittedRoles = allowedRoles ?? (requiredRole ? [requiredRole] : null);

  if (permittedRoles && !permittedRoles.includes(role)) {
    return <Navigate to={unauthorizedRedirect} replace />;
  }

  return children ?? <Outlet />;
}

export default ProtectedRoute;
