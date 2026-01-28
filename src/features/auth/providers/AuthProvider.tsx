import { createContext, useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { authClient } from '../lib/client';
import type { AuthContextValue, AuthState, AuthAction, User } from '../types';

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface BetterAuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthProviderProps {
  children: ReactNode;
  betterAuth: BetterAuthState;
}

export function AuthProvider({ children, betterAuth }: AuthProviderProps) {
  // Track current auth action (signing_in, signing_up, signing_out)
  const [action, setAction] = useState<AuthAction | null>(null);

  // Query current user details from Convex
  const authUser = useQuery(api.auth.getCurrentUser);

  // Derive user object
  const user: User | null = useMemo(() => {
    if (!authUser) return null;
    return {
      id: authUser._id,
      email: authUser.email,
      name: authUser.name || undefined,
      image: authUser.image || undefined,
    };
  }, [authUser]);

  // Determine initialization state
  const isInitialized = !betterAuth.isLoading && authUser !== undefined;

  // Combined loading state
  const isLoading = betterAuth.isLoading || authUser === undefined;

  // Auth state machine
  const state: AuthState = useMemo(() => {
    if (betterAuth.isLoading) return { type: 'initializing' };
    if (isLoading) return { type: 'checking' };
    if (!betterAuth.isAuthenticated) return { type: 'unauthenticated' };
    return { type: 'authenticated' };
  }, [betterAuth.isLoading, betterAuth.isAuthenticated, isLoading]);

  const clearError = useCallback(() => {
    // Errors are handled by the client
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setAction({ type: 'signing_in' });
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        throw new Error(result.error.message || 'Sign in failed');
      }
    } finally {
      setAction(null);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    setAction({ type: 'signing_up' });
    try {
      const result = await authClient.signUp.email({
        email,
        password,
        name: name || email.split('@')[0],
      });
      if (result.error) {
        throw new Error(result.error.message || 'Sign up failed');
      }
    } finally {
      setAction(null);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAction({ type: 'signing_out' });
    try {
      await authClient.signOut();
    } finally {
      setAction(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: betterAuth.isAuthenticated,
      isInitialized,
      state,
      action,
      signIn,
      signUp,
      signOut,
      clearError,
    }),
    [
      user,
      isLoading,
      betterAuth.isAuthenticated,
      isInitialized,
      state,
      action,
      signIn,
      signUp,
      signOut,
      clearError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
