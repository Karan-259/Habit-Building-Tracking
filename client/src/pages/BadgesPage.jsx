import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getColorMeta, getLocalTodayKey } from '../utils/theme.js';
import HabitIcon from '../components/HabitIcon.jsx';

export default function BadgesPage() {
  const { user } = useAuth();
  const [badges, setBadges] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/api/habits?today=${getLocalTodayKey()}`)
      .then((res) => {
        setBadges(res.badges || []);
        setSummary(res.summary || null);
      })
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 600 }}>
        Loading badges...
      </div>
    );
  }

  return (
    <main style={{ padding: '24px 0 56px' }}>
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 20,
          }}
        >
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Achievement Badges</h1>

          <div style={{ display: 'flex', gap: 8 }}>
            <span className="pill" style={{ padding: '6px 12px', fontSize: '0.84rem' }}>
              {summary?.unlockedBadgesCount || 0} / {summary?.totalBadgesCount || badges.length} Unlocked
            </span>
            <span className="pill" style={{ background: 'var(--primary-soft)', color: 'var(--primary)', borderColor: '#C7D2FE', padding: '6px 12px', fontSize: '0.84rem' }}>
              {summary?.xp || 0} XP
            </span>
          </div>
        </div>

        <div className="grid-4">
          {badges.map((badge) => {
            const meta = getColorMeta(badge.color);
            return (
              <div
                key={badge.id}
                className="card"
                style={{
                  padding: '18px',
                  opacity: badge.unlocked ? 1 : 0.72,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div
                      className="icon-box"
                      style={{
                        width: 40,
                        height: 40,
                        background: badge.unlocked ? meta.soft : 'var(--surface-subtle)',
                        color: badge.unlocked ? meta.main : 'var(--ink-muted)',
                        border: `1px solid ${badge.unlocked ? meta.border : 'var(--border)'}`,
                      }}
                    >
                      <HabitIcon icon={badge.icon} size={20} />
                    </div>

                    <span
                      className="pill"
                      style={{
                        background: badge.unlocked ? 'var(--emerald-soft)' : 'var(--surface-subtle)',
                        color: badge.unlocked ? '#047857' : 'var(--ink-muted)',
                        borderColor: badge.unlocked ? '#A7F3D0' : 'var(--border)',
                      }}
                    >
                      {badge.unlocked ? 'Unlocked' : <><Lock size={11} /> Locked</>}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{badge.name}</h3>
                  <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '0.82rem', lineHeight: 1.45 }}>
                    {badge.description}
                  </p>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 600, marginBottom: 5 }}>
                    <span style={{ color: meta.text }}>+{badge.xp} XP</span>
                    <span style={{ color: 'var(--ink-muted)' }}>
                      {badge.progress} / {badge.target}
                    </span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: '#E2E8F0', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${badge.progressPct}%`,
                        height: '100%',
                        borderRadius: 999,
                        background: badge.unlocked ? meta.main : '#94A3B8',
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
