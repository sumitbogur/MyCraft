import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LumaSpin } from '../components/ui/luma-spin';

/**
 * Protects a route by requiring authentication and optionally specific roles.
 * Passes the attempted location in router state so login can return the user there.
 */
function ProtectedRoute({ children, allowedRoles, redirectTo = '/auth/role-selection' }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="max-w-md mx-auto py-20 flex flex-col items-center justify-center gap-4 text-sm text-muted">
        <LumaSpin label="Checking session" />
        <span>Checking session...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white border border-sand rounded-2xl p-8 text-center space-y-3">
        <h2 className="font-serif text-2xl font-bold text-ink">Access Denied</h2>
        <p className="text-sm text-muted">
          Your account role (<strong>{user.role}</strong>) does not have access
          to this page.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-2 rounded-xl bg-terracotta text-white text-sm font-medium"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
