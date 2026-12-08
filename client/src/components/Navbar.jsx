import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Award, BarChart3, CheckCircle2, Flame, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials } from '../utils/theme.js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        padding: '12px 0',
        backdropFilter: 'blur(12px)',
        background: 'rgba(248, 250, 252, 0.85)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            className="icon-box"
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: 'var(--primary)',
              color: '#fff',
            }}
          >
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-dumbbell preview-icon"><path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/></svg>
</div>
          <span className="font-display" style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)' }}>
            HabitFlow
          </span>
        </Link>

        {isLanding ? (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '24px', fontSize: '0.9rem', fontWeight: 500, color: 'var(--ink-soft)' }}>
            <a href="#catalog">Templates</a>
            <a href="#demo">Demo</a>
            <a href="#reviews">Reviews</a>
          </nav>
        ) : user ? (
          <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { to: '/habits', label: 'Habits', icon: CheckCircle2 },
              { to: '/reports', label: 'Reports', icon: BarChart3 },
              { to: '/badges', label: 'Badges', icon: Award },
            ].map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={active ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                >
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        ) : null}

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {user ? (
            <>
              <span className="pill" style={{ background: 'var(--primary-soft)', color: 'var(--primary)', borderColor: '#C7D2FE' }}>
                {user.xp || 0} XP
              </span>
              {isLanding ? (
                <Link to="/dashboard" className="btn btn-primary btn-sm">
                  Dashboard
                </Link>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '4px 10px 4px 4px',
                      borderRadius: 999,
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: 'var(--ink)',
                        color: '#fff',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                      }}
                    >
                      {getInitials(user.name)}
                    </span>
                    <span>{user.name.split(' ')[0]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-secondary btn-sm"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
