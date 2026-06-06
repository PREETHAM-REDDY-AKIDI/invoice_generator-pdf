import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Sun,
  Moon,
  List,
  SignOut,
  Plus,
  Receipt,
  ChartBar,
} from '@phosphor-icons/react';

export default function Navbar({ onMenuToggle }) {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="nav-bar" id="main-navbar">
      {/* ─── Left: hamburger + logo ─── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {isAuthenticated && (
          <button
            className="btn-icon btn-ghost hide-desktop"
            onClick={onMenuToggle}
            aria-label="Toggle sidebar"
            id="sidebar-toggle-btn"
          >
            <List size={22} weight="bold" />
          </button>
        )}
        <Link
          to={isAuthenticated ? '/dashboard' : '/login'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
            color: 'inherit',
          }}
          id="nav-logo-link"
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--color-accent-500), var(--color-accent-400))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 16,
              color: '#fff',
              fontFamily: 'var(--font-mono)',
            }}
          >
            Iv
          </div>
          <span
            style={{
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: '-0.02em',
            }}
          >
            Invocio
          </span>
        </Link>
      </div>

      {/* ─── Center: nav links (desktop only) ─── */}
      {isAuthenticated && (
        <div
          className="hide-mobile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            marginLeft: 48,
          }}
        >
          <Link to="/dashboard" className="btn btn-ghost btn-sm" id="nav-dashboard-link">
            <ChartBar size={16} weight="bold" />
            Dashboard
          </Link>
          <Link to="/invoices" className="btn btn-ghost btn-sm" id="nav-invoices-link">
            <Receipt size={16} weight="bold" />
            Invoices
          </Link>
          <Link to="/invoices/create" className="btn btn-ghost btn-sm" id="nav-create-link">
            <Plus size={16} weight="bold" />
            Create
          </Link>
        </div>
      )}

      {/* ─── Right: theme toggle + user ─── */}
      <div
        style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <button
          className="btn-icon btn-ghost"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          id="theme-toggle-btn"
          style={{
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            cursor: 'pointer',
            background: 'transparent',
            color: 'var(--color-surface-700)',
            transition: 'all 0.2s ease',
          }}
        >
          {theme === 'dark' ? <Sun size={18} weight="bold" /> : <Moon size={18} weight="bold" />}
        </button>

        {isAuthenticated && user && (
          <>
            <div
              className="hide-mobile"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '6px 12px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-200)',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--color-accent-600), var(--color-accent-400))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#fff',
                }}
              >
                {user.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name || user.email}
              </span>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              id="logout-btn"
              style={{ color: 'var(--color-danger-400)' }}
            >
              <SignOut size={16} weight="bold" />
              <span className="hide-mobile">Logout</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
