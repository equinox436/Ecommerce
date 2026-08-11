import { useEffect, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiEye, HiEyeOff } from 'react-icons/hi';
import { useAuthStore } from '../../../store/auth.store';
import { authService } from '../services/auth.service';

interface LoginPageProps {
  onSuccess?: () => void;
}

export default function LoginPage({ onSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { setUser } = useAuthStore();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const { data } = isRegister
        ? await authService.register({ email, password, name })
        : await authService.login({ email, password });
      setUser(data.user);
      // Call onSuccess callback if provided (for modal closing)
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/products');
      }
    } catch (err: unknown) {
      let message = 'Something went wrong';
      if (err && typeof err === 'object') {
        const axiosErr = err as { response?: { data?: { error?: string; message?: string }; status?: number }; message?: string };
        // Backend returned an error response
        if (axiosErr.response?.data?.error) {
          message = axiosErr.response.data.error;
        } else if (axiosErr.response?.data?.message) {
          message = axiosErr.response.data.message;
        } else if (axiosErr.response?.status === 409) {
          message = 'Email already registered';
        } else if (axiosErr.response?.status === 422) {
          message = 'Invalid email or password format';
        } else if (axiosErr.message) {
          // Network error (connection refused, timeout, etc.)
          message = axiosErr.message;
        }
      }
      setError(message);
    }
  }

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api/v1';

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-center mb-6">
          {isRegister ? 'Create Account' : 'Sign In'}
        </h1>
        {error && <p className="text-red-600 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-lg"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <HiEyeOff className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
            </button>
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700"
          >
            {isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>
        {googleClientId && (
          <a
            href={`${apiUrl}/auth/google`}
            className="mt-4 flex items-center justify-center gap-2 w-full py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Continue with Google
          </a>
        )}
        <p className="text-center text-sm text-gray-600 mt-6">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-brand-600 hover:underline"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
}

export function AuthCallbackPage() {
  const { fetchUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser().then(() => navigate('/products'));
  }, [fetchUser, navigate]);

  return <div className="text-center py-12">Signing in...</div>;
}
