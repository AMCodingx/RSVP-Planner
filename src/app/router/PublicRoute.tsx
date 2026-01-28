import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth';

interface PublicRouteProps {
  children: ReactNode;
  /** If true, redirects authenticated users away (for login page) */
  restricted?: boolean;
}

/**
 * PublicRoute - Wraps public routes like /login
 *
 * Best Practices:
 * - Shows content immediately without waiting for auth check
 * - Redirects authenticated users away from restricted pages silently
 * - No loading screens - keeps the UI responsive
 * - Preserves "from" location for post-login redirect
 *
 * Behavior:
 * - restricted=true: Login page, redirects to dashboard if authenticated
 * - restricted=false: Truly public pages (like RSVP), no redirect
 */
export function PublicRoute({ children, restricted = false }: PublicRouteProps) {
  const { isAuthenticated, isInitialized } = useAuth();
  const location = useLocation();

  // Get the page user tried to access before being redirected to login
  const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/dashboard';

  // Only redirect after we've determined auth state
  // This prevents flashing wrong content during initial load
  if (isInitialized && restricted && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  // Show public content immediately
  return <>{children}</>;
}
