import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Flame, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const STARTER_OPTIONS = [
  { id: 'deep-focus-study', label: 'Deep Focus Study (Daily)' },
  { id: 'daily-coding-kata', label: '1 Coding Problem (Daily)' },
  { id: 'hydrate-eight', label: '8 Glasses Water (Daily)' },
  { id: 'cardio-weekly', label: '4 Workouts (Weekly)' },
  { id: 'monthly-reading', label: '12 Chapters (Monthly)' },
];

export default function AuthPage({ mode = 'login' }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, register, loginDemo } = useAuth();

  const isRegister = mode === 'register';
  const [name, setName] = useState('');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [selectedStarters, setSelectedStarters] = useState(() => {
    const t = searchParams.get('template');
    return t ? [t] : [];
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  function toggleStarter(id) {
    setSelectedStarters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({
          name,
          email,
          password,
          starterTemplateIds: selectedStarters,
        });
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemo() {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{ padding: '48px 0 64px' }}>
      <div className="container" style={{ maxWidth: 440 }}>
        <div className="card" style={{ padding: '28px' }}>
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>
              {isRegister ? 'Create an account' : 'Sign in to HabitFlow'}
            </h1>
            <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '0.9rem' }}>
              {isRegister ? 'Set up your personal habit tracker.' : 'Continue tracking your daily streaks.'}
            </p>
          </div>

          {error && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--rose-soft)',
                border: '1px solid #FECDD3',
                color: '#E11D48',
                fontSize: '0.88rem',
                fontWeight: 600,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
            {isRegister && (
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Lee"
                  className="input"
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="input"
              />
            </div>

            {isRegister && (
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                  Starter Habits
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {STARTER_OPTIONS.map((opt) => {
                    const active = selectedStarters.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => toggleStarter(opt.id)}
                        className={active ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                      >
                        {active ? '✓ ' : '+ '}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ marginTop: 4 }}>
              {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div style={{ margin: '16px 0', display: 'flex', alignItems: 'center', gap: 10, color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={submitting}
            className="btn btn-secondary"
            style={{ width: '100%' }}
          >
            <Flame size={16} color="#F43F5E" />
            Continue with Demo Account
          </button>

          <p style={{ textAlign: 'center', marginTop: 18, marginBottom: 0, fontSize: '0.88rem', color: 'var(--ink-soft)' }}>
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  Sign in
                </Link>
              </>
            ) : (
              <>
                No account yet?{' '}
                <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  Create one
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </main>
  );
}
