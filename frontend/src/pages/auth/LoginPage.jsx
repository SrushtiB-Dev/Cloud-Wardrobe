import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';

export default function LoginPage({ isAdminPortal = false }) {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.role === 'admin' ? '/admin' : '/dashboard';
      navigate(location.state?.from?.pathname || target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({
        email: email.trim(),
        password,
        portal: isAdminPortal ? 'admin' : 'customer',
      });
      const fallback = data.user.role === 'admin' ? '/admin' : '/dashboard';
      navigate(location.state?.from?.pathname || fallback, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      badge={isAdminPortal ? 'Admin Portal' : 'Customer Account'}
      title={isAdminPortal ? 'Admin Sign In' : 'Welcome Back'}
      subtitle={
        isAdminPortal
          ? 'Sign in with your administrator credentials to manage listings and platform operations.'
          : 'Sign in to rent curated outfits or manage your own listed wardrobe.'
      }
      footer={
        isAdminPortal ? (
          <span>
            Looking to rent or lend?{' '}
            <Link to="/login" className="font-semibold text-forest hover:underline">
              Customer Login
            </Link>
          </span>
        ) : (
          <div className="space-y-2">
            <p>
              New to Cloud-Wardrobe?{' '}
              <Link to="/register" className="font-semibold text-forest hover:underline">
                Create an Account
              </Link>
            </p>
            <p className="text-xs">
              Platform Administrator?{' '}
              <Link to="/admin/login" className="font-medium text-charcoal hover:text-forest">
                Admin Login
              </Link>
            </p>
          </div>
        )
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-charcoal mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-charcoal-light absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-charcoal">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-forest hover:text-gold-dark"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-charcoal-light absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full pl-10 pr-10 py-2.5 bg-ivory border border-charcoal/15 rounded-lg text-sm text-charcoal focus:outline-none focus:border-forest"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-light hover:text-charcoal"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing In...
            </>
          ) : (
            <span>{isAdminPortal ? 'Sign In as Admin' : 'Sign In'}</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
