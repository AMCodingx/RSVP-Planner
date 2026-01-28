import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

interface UseAuthCheckOptions {
  /** Require authentication - redirect to login if not authenticated */
  requireAuth?: boolean;
  /** Redirect authenticated users away (for login page) */
  redirectAuthenticated?: boolean;
  /** Where to redirect when auth fails */
  fallbackUrl?: string;
  /** Where to redirect authenticated users (for restricted routes) */
  successRedirect?: string;
  /** Callback when auth check completes */
  onChecked?: (isAuthenticated: boolean) => void;
}

/**
 * useAuthCheck - Background authentication checking hook
 *
 * Best Practices:
 * - Runs auth checks in the background without blocking UI
 * - Handles redirects silently when auth state changes
 * - Prevents unnecessary redirects with ref tracking
 * - Respects the initial loading state to avoid flash-of-wrong-content
 */
export function useAuthCheck(options: UseAuthCheckOptions = {}): void {
  const {
    requireAuth = false,
    redirectAuthenticated = false,
    fallbackUrl = '/login',
    successRedirect = '/dashboard',
    onChecked,
  } = options;

  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isInitialized } = useAuth();

  // Track if we've completed the initial check to prevent double redirects
  const hasCheckedRef = useRef(false);
  // Track previous auth state to detect changes
  const prevAuthRef = useRef<boolean | null>(null);

  useEffect(() => {
    // Wait for initial auth check to complete
    if (!isInitialized) return;

    const currentAuth = isAuthenticated;
    const previousAuth = prevAuthRef.current;

    // Call callback when check completes
    if (!hasCheckedRef.current) {
      onChecked?.(currentAuth);
      hasCheckedRef.current = true;
    }

    // Handle auth state changes
    if (previousAuth !== null && previousAuth !== currentAuth) {
      // Auth state changed - handle redirect
      if (!currentAuth && requireAuth) {
        navigate(fallbackUrl, {
          replace: true,
          state: { from: location.pathname },
        });
      } else if (currentAuth && redirectAuthenticated) {
        const from = (location.state as { from?: string })?.from;
        navigate(from || successRedirect, { replace: true });
      }
    }

    // Initial check - handle current state
    if (previousAuth === null) {
      if (!currentAuth && requireAuth) {
        navigate(fallbackUrl, {
          replace: true,
          state: { from: location.pathname },
        });
      } else if (currentAuth && redirectAuthenticated) {
        const from = (location.state as { from?: string })?.from;
        navigate(from || successRedirect, { replace: true });
      }
    }

    prevAuthRef.current = currentAuth;
  }, [
    isAuthenticated,
    isInitialized,
    requireAuth,
    redirectAuthenticated,
    fallbackUrl,
    successRedirect,
    navigate,
    location.pathname,
    location.state,
    onChecked,
  ]);

  // Reset ref when route changes (for reuse across routes)
  useEffect(() => {
    return () => {
      hasCheckedRef.current = false;
    };
  }, [location.pathname]);
}
