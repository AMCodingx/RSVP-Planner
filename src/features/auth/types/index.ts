export interface User {
  id: string;
  email: string;
  name?: string;
  image?: string;
}

export type AuthState =
  | { type: 'initializing' }
  | { type: 'checking' }
  | { type: 'authenticated' }
  | { type: 'unauthenticated' }
  | { type: 'error'; error: string };

export type AuthAction =
  | { type: 'signing_in' }
  | { type: 'signing_up' }
  | { type: 'signing_out' };

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
  state: AuthState;
  action: AuthAction | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpCredentials extends LoginCredentials {
  name?: string;
}

export interface AuthCheckResult {
  isAuthenticated: boolean;
  isChecking: boolean;
  hasChecked: boolean;
}
