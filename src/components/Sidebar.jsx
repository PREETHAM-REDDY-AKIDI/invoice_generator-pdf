import { NavLink } from 'react-router-dom';
import {
  ChartBar,
  Receipt,
  PlusCircle,
  Gear,
} from '@phosphor-icons/react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: ChartBar },
  { to: '/invoices', label: 'Invoices', icon: Receipt },
  { to: '/invoices/create', label: 'Create Invoice', icon: PlusCircle },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* ─── Mobile overlay ─── */}
      <div
        className={`sidebar-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ─── Sidebar panel ─── */}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="main-sidebar">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            height: '100%',
          }}
        >
          {/* ─── Section label ─── */}
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--color-surface-600)',
              padding: '8px 12px 4px',
            }}
          >
            Menu
          </div>

          {/* ─── Nav items ─── */}
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
              id={`sidebar-link-${to.replace(/\//g, '-').replace(/^-/, '')}`}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                fontSize: 14,
                fontWeight: 500,
                color: isActive ? 'var(--color-accent-400)' : 'var(--color-surface-800)',
                background: isActive ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
              })}
            >
              <Icon size={20} weight={label === 'Dashboard' ? 'fill' : 'bold'} />
              <span>{label}</span>
            </NavLink>
          ))}

          {/* ─── Bottom section ─── */}
          <div style={{ marginTop: 'auto', paddingTop: 16 }}>
            <div
              style={{
                padding: '16px 12px',
                borderTop: '1px solid var(--color-surface-200)',
              }}
            >
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(16, 185, 129, 0.06)',
                  border: '1px solid rgba(16, 185, 129, 0.1)',
                  fontSize: 12,
                  lineHeight: 1.5,
                  color: 'var(--color-surface-800)',
                }}
              >
                <span
                  style={{
                    fontWeight: 600,
                    color: 'var(--color-accent-400)',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Invocio v1.0
                </span>
                Professional invoice management
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
