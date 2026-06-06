import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeSlash, UserPlus } from '@phosphor-icons/react';

function getPasswordStrength(password) {
  let score = 0;
  if (!password) return { score: 0, label: '', color: '' };
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: 'Very Weak', color: '#ef4444' },
    { label: 'Weak', color: '#f97316' },
    { label: 'Fair', color: '#f59e0b' },
    { label: 'Good', color: '#84cc16' },
    { label: 'Strong', color: '#10b981' },
  ];

  const idx = Math.min(score, levels.length) - 1;
  return { score, ...levels[Math.max(0, idx)] };
}

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const watchPassword = watch('password', '');
  const strength = getPasswordStrength(watchPassword);

  const onSubmit = async (data) => {
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      });
      toast.success('Account created successfully');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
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
            Create your account
          </h1>
          <p style={{ fontSize: 14, color: 'var(--color-surface-700)' }}>
            Start managing invoices in minutes
          </p>
        </div>

        {/* ─── Form ─── */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card" style={{ padding: 32 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="input-group">
                <label htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  className={`input-field ${errors.name ? 'error' : ''}`}
                  placeholder="John Doe"
                  {...register('name', { required: 'Name is required' })}
                />
                {errors.name && <span className="input-error">{errors.name.message}</span>}
              </div>

              <div className="input-group">
                <label htmlFor="register-email">Email</label>
                <input
                  id="register-email"
                  type="email"
                  className={`input-field ${errors.email ? 'error' : ''}`}
                  placeholder="john@example.com"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
                  })}
                />
                {errors.email && <span className="input-error">{errors.email.message}</span>}
              </div>

              <div className="input-group">
                <label htmlFor="register-password">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`input-field ${errors.password ? 'error' : ''}`}
                    placeholder="Min. 8 characters"
                    style={{ paddingRight: 44 }}
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'At least 8 characters' },
                    })}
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

                {/* ─── Strength indicator ─── */}
                {watchPassword && (
                  <div style={{ marginTop: 6 }}>
                    <div className="strength-bar">
                      <div
                        className="strength-bar-fill"
                        style={{
                          width: `${(strength.score / 5) * 100}%`,
                          background: strength.color,
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 11, color: strength.color, marginTop: 4, display: 'block' }}>
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="register-confirm">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="register-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className={`input-field ${errors.confirmPassword ? 'error' : ''}`}
                    placeholder="Re-enter password"
                    style={{ paddingRight: 44 }}
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (val) => val === watchPassword || 'Passwords do not match',
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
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
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <EyeSlash size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="input-error">{errors.confirmPassword.message}</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isSubmitting}
                id="register-submit-btn"
                style={{ width: '100%', marginTop: 8 }}
              >
                <UserPlus size={18} weight="bold" />
                {isSubmitting ? 'Creating account...' : 'Create Account'}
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
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: 'var(--color-accent-400)',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
