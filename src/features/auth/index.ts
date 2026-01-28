// Auth feature public API

export { AuthProvider } from './providers/AuthProvider';
export { useAuth } from './hooks/useAuth';
export { useAuthCheck } from './hooks/useAuthCheck';
export { useCurrentUser, useCurrentCouple } from './hooks/useCurrentUser';
export { LoadingScreen } from './components/LoadingScreen';

export type {
  User,
  AuthContextValue,
  AuthState,
  AuthAction,
  LoginCredentials,
  SignUpCredentials,
  AuthCheckResult,
} from './types';
