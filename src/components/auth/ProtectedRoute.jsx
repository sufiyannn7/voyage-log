// ─── ProtectedRoute — redirects unauthenticated users to /login ───────────────
import { Navigate } from 'react-router-dom';
import { useAuth }  from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

/**
 * Props:
 *  children — the protected content / layout to render
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Still checking auth state — show spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
           style={{ background: 'var(--bg-primary)' }}>
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Not logged in — redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
