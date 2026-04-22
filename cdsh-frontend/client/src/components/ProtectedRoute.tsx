import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'student';
}

/**
 * Protected Route Component
 * Guards routes based on authentication and role
 * Redirects to appropriate login page based on user role or required role
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole = 'admin',
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to appropriate login page
    const loginUrl = requiredRole === 'admin' ? '/admin/login' : '/student/login';
    window.location.href = loginUrl;
    return null;
  }

  if (user?.role !== requiredRole) {
    // User doesn't have required role
    const loginUrl = requiredRole === 'admin' ? '/admin/login' : '/student/login';
    window.location.href = loginUrl;
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
