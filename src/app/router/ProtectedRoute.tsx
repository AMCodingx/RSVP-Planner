import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * ProtectedRoute - Wraps routes that require authentication
 *
 * Best Practices:
 * - Uses optimistic rendering: shows content while checking auth
 * - Only redirects when definitely unauthenticated
 * - No loading screens that interrupt user experience
 * - Background auth checks don't flash UI
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isInitialized } = useAuth();
  const location = useLocation();

  // During initial app load, we can show nothing or a minimal skeleton
  // This only happens on full page refresh, not during navigation
  if (!isInitialized) {
    // For optimistic UI, we could show children with disabled interactions
    // For now, we show nothing during initial load to prevent flash
    return null;
  }

  // Once initialized, only redirect if definitely not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User is authenticated - show the protected content
  return <>{children}</>;
}
