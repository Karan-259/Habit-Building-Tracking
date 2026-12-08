import { useMemo, useState } from 'react';
import { Award, Check, Flame, RotateCcw } from 'lucide-react';
import HabitIcon from '../HabitIcon.jsx';

const INITIAL_DEMO_HABITS = [
  { id: 'd1', title: 'Read 20 Mins', icon: 'book', color: '#4F46E5', soft: '#EEF2FF', done: true, streak: 6 },
  { id: 'd2', title: 'Solve 1 DSA Problem', icon: 'code', color: '#F43F5E', soft: '#FFF1F2', done: true, streak: 11 },
  { id: 'd3', title: '2L Water Intake', icon: 'droplets', color: '#0EA5E9', soft: '#F0F9FF', done: false, streak: 4 },
  { id: 'd4', title: '15m Mobility Walk', icon: 'dumbbell', color: '#10B981', soft: '#ECFDF5', done: false, streak: 5 },
];

const BASE_WEEK = [
  { day: 'Mon', pct: 75 },
  { day: 'Tue', pct: 100 },
  { day: 'Wed', pct: 50 },
  { day: 'Thu', pct: 100 },
  { day: 'Fri', pct: 75 },
  { day: 'Sat', pct: 100 },
];

export default function InteractiveDemo() {
  const [habits, setHabits] = useState(INITIAL_DEMO_HABITS);

  const completedCount = habits.filter((h) => h.done).length;
  const pct = Math.round((completedCount / habits.length) * 100);

  const topStreak = useMemo(
    () => Math.max(...habits.map((h) => h.streak + (h.done ? 1 : 0))),
    [habits]
  );

  const weekBars = [...BASE_WEEK, { day: 'Today', pct, isToday: true }];

  function toggleDemoHabit(id) {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  }

  function resetDemo() {
    setHabits(INITIAL_DEMO_HABITS);
  }

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <section id="demo" style={{ padding: '48px 0' }}>
      <div className="container">
        <div style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: '1.75rem', margin: '0 0 6px' }}>Interactive Tracker Demo</h2>
          <p style={{ color: 'var(--ink-soft)', fontSize: '0.95rem', margin: 0 }}>
            Toggle check-ins to preview real-time streak and completion updates.
          </p>
        </div>

        <div className="card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '24px',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Daily Checklist</span>
                <button type="button" onClick={resetDemo} className="btn btn-secondary btn-sm">
                  <RotateCcw size={13} /> Reset
                </button>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                {habits.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleDemoHabit(h.id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: h.done ? `1px solid ${h.color}40` : '1px solid var(--border)',
                      background: h.done ? 'var(--surface)' : 'var(--bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      textAlign: 'left',
                      width: '100%',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="icon-box" style={{ width: 36, height: 36, background: h.soft, color: h.color }}>
                        <HabitIcon icon={h.icon} size={18} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.93rem', color: 'var(--ink)' }}>{h.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                          {h.streak + (h.done ? 1 : 0)}d streak
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: h.done ? h.color : 'var(--surface)',
                        border: h.done ? 'none' : '1px solid var(--border-strong)',
                        color: h.done ? '#ffffff' : 'transparent',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Check size={15} strokeWidth={2.5} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
                <svg width="116" height="116" viewBox="0 0 116 116">
                  <circle cx="58" cy="58" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="10" />
                  <circle
                    cx="58"
                    cy="58"
                    r={radius}
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 58 58)"
                    style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                  />
                  <text x="58" y="56" textAnchor="middle" fontFamily="Plus Jakarta Sans" fontSize="20" fontWeight="700" fill="#0F172A">
                    {pct}%
                  </text>
                  <text x="58" y="73" textAnchor="middle" fontFamily="Inter" fontSize="10" fontWeight="600" fill="#64748B">
                    {completedCount}/{habits.length} DONE
                  </text>
                </svg>

                <div>
                  <span className="pill" style={{ background: 'var(--rose-soft)', color: '#E11D48', borderColor: '#FECDD3', marginBottom: 8 }}>
                    <Flame size={13} /> {topStreak}d Peak Streak
                  </span>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--ink)' }}>
                    {pct === 100 ? 'All daily targets complete' : `${habits.length - completedCount} remaining today`}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 10 }}>
                  7-Day Consistency
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, alignItems: 'end', height: 92 }}>
                  {weekBars.map((bar) => (
                    <div key={bar.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, height: '100%', justifyContent: 'flex-end' }}>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: 26,
                          height: `${Math.max(8, bar.pct * 0.65)}px`,
                          borderRadius: 6,
                          background: bar.isToday ? 'var(--emerald)' : 'var(--primary)',
                          transition: 'height 0.3s ease',
                        }}
                      />
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: bar.isToday ? 'var(--ink)' : 'var(--ink-muted)' }}>
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: '8px 12px',
                  borderRadius: 9,
                  background: pct === 100 ? 'var(--emerald-soft)' : 'var(--surface)',
                  border: pct === 100 ? '1px solid #A7F3D0' : '1px solid var(--border)',
                  color: pct === 100 ? '#047857' : 'var(--ink-soft)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Award size={15} />
                {pct === 100 ? 'Perfect Day badge unlocked (+150 XP)' : 'Complete all 4 items to unlock Perfect Day'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
