import type { ReactNode } from 'react';
import { ConvexReactClient, useConvexAuth } from 'convex/react';
import { ConvexBetterAuthProvider } from '@convex-dev/better-auth/react';
import { authClient } from '../../features/auth/lib/client';
import { AuthProvider } from '../../features/auth';

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string, {
  // Don't pause queries - let them run and handle auth errors
  expectAuth: false,
});

interface AppProvidersProps {
  children: ReactNode;
}

// Wrapper to bridge ConvexBetterAuth with our AuthProvider
function AuthBridge({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  return (
    <AuthProvider betterAuth={{ isLoading, isAuthenticated }}>
      {children}
    </AuthProvider>
  );
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ConvexBetterAuthProvider client={convex} authClient={authClient}>
      <AuthBridge>
        {children}
      </AuthBridge>
    </ConvexBetterAuthProvider>
  );
}
