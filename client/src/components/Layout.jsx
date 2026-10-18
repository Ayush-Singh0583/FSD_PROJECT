import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) => (isActive ? 'active' : '');

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '◉', end: true },
  { to: '/events', label: 'Events', icon: '◆' },
  { to: '/calendar', label: 'Calendar', icon: '▦' },
  { to: '/sub-events', label: 'Sub-events', icon: '◈' },
  { to: '/participants', label: 'Participants', icon: '◎' },
  { to: '/submissions', label: 'Submissions', icon: '▲' },
];

const STAFF_NAV = [
  { to: '/judge', label: 'Judge panel', icon: '★', roles: ['judge', 'staff'] },
  { to: '/announcements', label: 'Announcements', icon: '◇' },
  { to: '/feedback', label: 'Feedback', icon: '◐' },
  { to: '/attendance', label: 'Attendance', icon: '✓' },
  { to: '/volunteers', label: 'Volunteers', icon: '◑', roles: ['staff', 'volunteer'] },
  { to: '/reports', label: 'Reports', icon: '▤', roles: ['staff'] },
  { to: '/admin', label: 'Admin Panel', icon: '⚙', roles: ['admin'] },
  { to: '/profile', label: 'Profile', icon: '○' },
];

export default function Layout({ children }) {
  const { user, logout, isStaff, isJudge, isVolunteer } = useAuth();

  const isAdmin = user?.role === 'admin';

  const shouldShow = (item) => {
    if (!item.roles) return true;
    if (item.roles.includes('admin') && isAdmin) return true;
    if (item.roles.includes('staff') && isStaff) return true;
    if (item.roles.includes('judge') && (isJudge || isStaff)) return true;
    if (item.roles.includes('volunteer') && (isVolunteer || isStaff)) return true;
    return false;
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">✦ EventSphere</div>
        <nav>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              <span style={{ fontSize: '0.72rem', opacity: 0.65, width: '16px', textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {/* Divider before staff items */}
          {STAFF_NAV.filter(shouldShow).length > 0 && (
            <div style={{
              height: '1px',
              background: 'linear-gradient(90deg, var(--border), transparent)',
              margin: '0.5rem 0.4rem',
              opacity: 0.6,
            }} />
          )}

          {STAFF_NAV.filter(shouldShow).map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              <span style={{ fontSize: '0.72rem', opacity: 0.65, width: '16px', textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: '#fff',
                flexShrink: 0,
                boxShadow: '0 2px 8px rgba(99, 102, 241, 0.2)',
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontWeight: 600,
                color: 'var(--text)',
                fontSize: '0.85rem',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {user?.name}
              </div>
              <div style={{
                fontSize: '0.7rem',
                textTransform: 'capitalize',
                color: 'var(--accent-light)',
                fontWeight: 500,
              }}>
                {user?.role}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', fontSize: '0.82rem' }}
            onClick={logout}
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
