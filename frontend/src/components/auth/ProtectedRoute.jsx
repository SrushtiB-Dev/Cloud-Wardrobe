import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import MainLayout from '../layout/MainLayout';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-charcoal-muted">
          <Loader2 className="w-7 h-7 animate-spin text-forest" />
          <p className="text-sm font-medium">Verifying your session...</p>
        </div>
      </MainLayout>
    );
  }

  if (!isAuthenticated) {
    const loginPath = allowedRoles.includes('admin') && !allowedRoles.includes('customer')
      ? '/admin/login'
      : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
