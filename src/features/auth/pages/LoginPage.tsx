import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Heart, Mail, Lock, Loader2, User, ArrowRight, CheckCircle, Sparkles } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center p-4"
        style={{
          background: 'linear-gradient(135deg, rgb(252 248 243) 0%, rgb(255 250 245) 50%, rgb(250 245 238) 100%)'
        }}>
        <div className="w-full max-w-md">
          <div className="romantic-card p-8 text-center">
            <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{
                background: 'linear-gradient(135deg, rgb(180 220 180) 0%, rgb(160 200 160) 100%)'
              }}>
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-stone-700 mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
              Account Created!
            </h2>
            <p className="text-stone-500 mb-6">
              Your account has been created successfully. Please sign in to continue.
            </p>
            <button
              onClick={() => switchMode('login')}
              className="w-full btn-romantic btn-primary-romantic flex items-center justify-center gap-2"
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
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'linear-gradient(135deg, rgb(252 248 243) 0%, rgb(255 250 245) 50%, rgb(250 245 238) 100%)'
      }}>
      <div className="w-full max-w-md">
        <div className="romantic-card overflow-hidden">
          {/* Header */}
          <div className="relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgb(200 130 130) 0%, rgb(180 100 100) 100%)'
            }}>
            {/* Decorative pattern */}
            <div className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5 L35 25 L55 30 L35 35 L30 55 L25 35 L5 30 L25 25 Z' fill='white' fill-opacity='0.5'/%3E%3C/svg%3E")`,
                backgroundSize: '60px 60px'
              }} />
            
            <div className="relative z-10 p-8 text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)'
                }}>
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                Wedding RSVP Planner
              </h1>
              <p className="text-rose-100 text-sm flex items-center justify-center gap-2">
                <Sparkles className="h-3.5 w-3.5" />
                {mode === 'login' ? 'Sign in to manage your wedding' : 'Create your wedding planner account'}
                <Sparkles className="h-3.5 w-3.5" />
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="p-8">
            {formError && (
              <div className="mb-4 p-3 rounded-xl text-sm"
                style={{
                  background: 'linear-gradient(135deg, rgb(252 235 235) 0%, rgb(245 225 225) 100%)',
                  border: '1px solid rgb(235 200 200)',
                  color: 'rgb(180 80 80)'
                }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium text-stone-600 mb-1.5">
                    Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full input-romantic pl-11"
                      placeholder="Your name"
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full input-romantic pl-11"
                    placeholder="you@example.com"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full input-romantic pl-11"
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
                  'w-full btn-romantic btn-primary-romantic',
                  isLoading && 'cursor-not-allowed opacity-70'
                )}
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
                disabled={isLoading}
                className="text-sm text-rose-500 hover:text-rose-600 font-medium disabled:opacity-50 transition-colors"
              >
                {mode === 'login'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'}
              </button>
            </div>

            <div className="floral-divider mt-6 text-stone-300">
              <Heart className="h-3 w-3" />
            </div>
            
            <p className="mt-4 text-center text-xs text-stone-400">
              Private wedding planning app
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
