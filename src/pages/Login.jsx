import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeSlash, SignIn } from '@phosphor-icons/react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      remember: localStorage.getItem('rememberLogin') === 'true',
    },
  });

  const onSubmit = async (data) => {
    try {
      await login(
        { email: data.email, password: data.password },
        data.remember
      );
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div
      className="page-enter"
      style={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: '1fr',
        placeItems: 'center',
        padding: 20,
        background: 'var(--color-surface-0)',
      }}
    >
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* ─── Brand ─── */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, var(--color-accent-500), var(--color-accent-400))',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 20,
              color: '#fff',
              fontFamily: 'var(--font-mono)',
              marginBottom: 16,
            }}
          >
            Iv
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              marginBottom: 8,
            }}
          >
            Welcome back
          </h1>
          <p style={{ fontSize: 14, color: 'var(--color-surface-700)' }}>
            Sign in to your Invocio dashboard
          </p>
        </div>

        {/* ─── Form ─── */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="input-group">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  className={`input-field ${errors.email ? 'error' : ''}`}
                  placeholder="john@example.com"
                  autoComplete="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                  })}
                />
                {errors.email && <span className="input-error">{errors.email.message}</span>}
              </div>

              <div className="input-group">
                <label htmlFor="login-password">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`input-field ${errors.password ? 'error' : ''}`}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    style={{ paddingRight: 44 }}
                    {...register('password', { required: 'Password is required' })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--color-surface-600)',
                      display: 'flex',
                    }}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <span className="input-error">{errors.password.message}</span>}
              </div>

              {/* ─── Remember me ─── */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  color: 'var(--color-surface-800)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  {...register('remember')}
                  style={{
                    width: 16,
                    height: 16,
                    accentColor: 'var(--color-accent-500)',
                    cursor: 'pointer',
                  }}
                />
                Remember me
              </label>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isSubmitting}
                id="login-submit-btn"
                style={{ width: '100%', marginTop: 8 }}
              >
                <SignIn size={18} weight="bold" />
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </div>
        </form>

        <p
          style={{
            textAlign: 'center',
            marginTop: 24,
            fontSize: 14,
            color: 'var(--color-surface-700)',
          }}
        >
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            style={{
              color: 'var(--color-accent-400)',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
