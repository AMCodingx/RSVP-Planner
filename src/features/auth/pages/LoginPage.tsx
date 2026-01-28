import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Heart, Mail, Lock, Loader2, User, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from '../components/LoadingScreen';
import { cn } from '../../../shared/lib/utils';

type AuthMode = 'login' | 'signup' | 'success';

/**
 * LoginPage - Authentication page with login and signup
 *
 * Features:
 * - Seamless auth state handling
 * - Redirects authenticated users automatically
 * - Shows loading screens only during active auth operations
 * - Preserves redirect location for post-login navigation
 */
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isInitialized, action, signIn, signUp, clearError } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [formError, setFormError] = useState('');

  // Get redirect path from location state or default to dashboard
  const from = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/dashboard';

  // Redirect if already authenticated (only after initial check)
  useEffect(() => {
    if (isInitialized && isAuthenticated && user) {
      navigate(from, { replace: true });
    }
  }, [isInitialized, isAuthenticated, user, navigate, from]);

  // Handle sign up success
  useEffect(() => {
    if (mode === 'signup' && !action && !formError) {
      // Check if we just completed a successful signup
      const timer = setTimeout(() => {
        setMode('success');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [mode, action, formError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    clearError();

    try {
      if (mode === 'login') {
        await signIn(email, password);
        // Navigation handled by useEffect when isAuthenticated changes
      } else {
        await signUp(email, password, name);
        // Stay on page, mode will change to 'success'
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setFormError('');
    clearError();
    // Clear form fields when switching
    if (newMode !== 'success') {
      setEmail('');
      setPassword('');
      setName('');
    }
  };

  // Show loading screen during active auth operations
  if (action?.type === 'signing_in') {
    return <LoadingScreen message="Signing you in..." subMessage="Preparing your wedding planner" />;
  }

  if (action?.type === 'signing_up') {
    return <LoadingScreen message="Creating your account..." subMessage="Setting up your wedding planner" />;
  }

  // Success state after sign up
  if (mode === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-rose-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              Account Created!
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Your account has been created successfully. Please sign in to continue.
            </p>
            <button
              onClick={() => switchMode('login')}
              className="w-full py-2.5 px-4 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              Go to Sign In
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // At this point, action can only be null or 'signing_out' (but signing_out redirects)
  const isLoading = action !== null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-white to-rose-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-500 to-pink-600 p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Wedding RSVP Planner</h1>
            <p className="text-rose-100 text-sm">
              {mode === 'login' ? 'Sign in to manage your wedding' : 'Create your wedding planner account'}
            </p>
          </div>

          {/* Form */}
          <div className="p-8">
            {formError && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                      placeholder="Your name"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="you@example.com"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                    placeholder="••••••••"
                    required
                    disabled={isLoading}
                    minLength={8}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={cn(
                  'w-full py-2.5 px-4 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2',
                  isLoading && 'cursor-not-allowed'
                )}
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
                disabled={isLoading}
                className="text-sm text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-medium disabled:opacity-50"
              >
                {mode === 'login'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'}
              </button>
            </div>

            <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
              Private wedding planning app
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
