import { useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';

interface AuthUser {
  _id: string;
  _creationTime: number;
  email: string;
  name?: string;
  emailVerified: boolean;
  createdAt: number;
  updatedAt: number;
}

export function useCurrentUser() {
  const user = useQuery(api.auth.getCurrentUser) as AuthUser | null | undefined;
  
  return {
    user,
    isLoading: user === undefined,
    isAuthenticated: !!user,
  };
}

export function useCurrentCouple() {
  const couple = useQuery(api.auth.getCurrentCouple);
  
  return {
    couple,
    isLoading: couple === undefined,
  };
}
