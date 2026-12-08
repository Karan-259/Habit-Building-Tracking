import { useState } from 'react';
import { ArrowRight, Check, Flame, Trophy } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import HabitIcon from '../HabitIcon.jsx';

export default function HeroSection() {
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);

  async function handleDemoPortal() {
    setDemoLoading(true);
    try {
      await loginDemo();
      navigate('/dashboard');
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <section style={{ padding: '64px 0 48px' }}>
      <div
        className="container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '42px',
          alignItems: 'center',
        }}
      >
        <div>
          <span
            className="pill"
            style={{ background: 'var(--primary-soft)', color: 'var(--primary)', borderColor: '#C7D2FE', marginBottom: 18 }}
          >
            Daily, Weekly & Monthly Habit Tracker
          </span>

          <h1
            style={{
              fontSize: 'clamp(2.25rem, 4.4vw, 3.35rem)',
              lineHeight: 1.08,
              margin: '0 0 16px',
              color: 'var(--ink)',
              fontWeight: 800,
            }}
          >
            Build consistent habits. Track every streak.
          </h1>

          <p
            style={{
              fontSize: '1.05rem',
              lineHeight: 1.6,
              color: 'var(--ink-soft)',
              margin: '0 0 26px',
              maxWidth: 480,
            }}
          >
            A focused workspace to log daily check-ins, monitor weekly and monthly targets, and review visual consistency reports.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                Open Dashboard
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  Get Started Free
                  <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  onClick={handleDemoPortal}
                  disabled={demoLoading}
                  className="btn btn-secondary"
                >
                  {demoLoading ? 'Loading...' : 'Try Demo Account'}
                </button>
              </>
            )}
            <a href="#demo" className="btn btn-secondary">
              Live Demo
            </a>
          </div>
        </div>

        {/* Clean SaaS Preview Card */}
        <div className="card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Today’s Progress
              </div>
              <h3 style={{ margin: '2px 0 0', fontSize: '1.15rem' }}>Maya Lin</h3>
            </div>
            <span className="pill" style={{ background: 'var(--rose-soft)', color: '#E11D48', borderColor: '#FECDD3' }}>
              <Flame size={13} /> 14d Streak
            </span>
          </div>

          <div style={{ display: 'grid', gap: '10px' }}>
            {[
              { icon: 'book', title: 'Deep Focus Study Block', meta: 'Daily • 1/1 session', done: true, color: '#4F46E5', soft: '#EEF2FF' },
              { icon: 'code', title: 'Solve 1 Coding Problem', meta: 'Daily • 14d streak', done: true, color: '#F43F5E', soft: '#FFF1F2' },
              { icon: 'droplets', title: 'Hydrate 8 Glasses', meta: 'Daily • 6/8 glasses', done: false, color: '#0EA5E9', soft: '#F0F9FF' },
            ].map((row) => (
              <div
                key={row.title}
                style={{
                  borderRadius: 12,
                  padding: '12px 14px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="icon-box" style={{ width: 36, height: 36, background: row.soft, color: row.color }}>
                    <HabitIcon icon={row.icon} size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.93rem' }}>{row.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{row.meta}</div>
                  </div>
                </div>
                <span
                  className="pill"
                  style={{
                    background: row.done ? 'var(--emerald-soft)' : 'var(--amber-soft)',
                    color: row.done ? '#047857' : '#B45309',
                    borderColor: row.done ? '#A7F3D0' : '#FDE68A',
                  }}
                >
                  {row.done ? <><Check size={12} /> Done</> : '75%'}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 14,
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.82rem',
              color: 'var(--ink-soft)',
              fontWeight: 600,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Trophy size={14} color="#F59E0B" /> 14-Day Milestone Unlocked
            </span>
            <span style={{ color: 'var(--primary)' }}>420 XP</span>
          </div>
        </div>
      </div>
    </section>
  );
}
