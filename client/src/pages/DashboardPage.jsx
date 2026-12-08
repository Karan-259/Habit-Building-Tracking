import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, Flame, Plus, Sparkles, Target } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getLocalTodayKey } from '../utils/theme.js';
import HabitCard from '../components/HabitCard.jsx';
import HabitModal from '../components/HabitModal.jsx';
import HabitIcon from '../components/HabitIcon.jsx';
import { CategoryChart, ConsistencyHeatmap, ProgressRing, TrendBarChart } from '../components/Charts.jsx';

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [habitsData, setHabitsData] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [toastBadges, setToastBadges] = useState([]);

  const todayKey = getLocalTodayKey();

  const loadDashboard = useCallback(async () => {
    try {
      const [hRes, oRes] = await Promise.all([
        apiRequest(`/api/habits?today=${todayKey}`),
        apiRequest(`/api/reports/overview?today=${todayKey}`),
      ]);
      setHabitsData(hRes);
      setOverview(oRes);
    } finally {
      setLoading(false);
    }
  }, [todayKey]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleCheckIn(habitId, action) {
    setBusyId(habitId);
    try {
      const res = await apiRequest(`/api/habits/${habitId}/checkin`, {
        method: 'POST',
        body: { action, dateKey: todayKey, today: todayKey },
      });
      setHabitsData(res);
      if (res.newlyUnlocked?.length) {
        setToastBadges(res.newlyUnlocked);
        setTimeout(() => setToastBadges([]), 5000);
      }
      const oRes = await apiRequest(`/api/reports/overview?today=${todayKey}`);
      setOverview(oRes);
      refreshUser().catch(() => {});
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveHabit(payload) {
    if (editingHabit) {
      await apiRequest(`/api/habits/${editingHabit._id}`, {
        method: 'PATCH',
        body: { ...payload, today: todayKey },
      });
    } else {
      await apiRequest('/api/habits', {
        method: 'POST',
        body: { ...payload, today: todayKey },
      });
    }
    setEditingHabit(null);
    await loadDashboard();
    refreshUser().catch(() => {});
  }

  async function handleDeleteHabit(habit) {
    if (!window.confirm(`Delete "${habit.title}"?`)) return;
    await apiRequest(`/api/habits/${habit._id}?today=${todayKey}`, { method: 'DELETE' });
    await loadDashboard();
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 600 }}>
        Loading dashboard...
      </div>
    );
  }

  const summary = habitsData?.summary || {
    totalHabits: 0,
    dailyCompletedToday: 0,
    dailyTotal: 0,
    longestStreak: 0,
    totalCheckIns: 0,
    xp: user?.xp || 0,
    unlockedBadgesCount: 0,
    totalBadgesCount: 8,
  };

  const dailyPct = summary.dailyTotal
    ? Math.round((summary.dailyCompletedToday / summary.dailyTotal) * 100)
    : 0;

  const unlockedBadges = (habitsData?.badges || []).filter((b) => b.unlocked);

  return (
    <main style={{ padding: '24px 0 56px' }}>
      <div className="container">
        {toastBadges.length > 0 && (
          <div
            className="card"
            style={{
              padding: '12px 18px',
              marginBottom: 18,
              background: 'var(--emerald-soft)',
              borderColor: '#A7F3D0',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              color: '#047857',
              fontWeight: 600,
            }}
          >
            <Award size={18} />
            <span>Badge unlocked: {toastBadges.map((b) => b.name).join(', ')}</span>
          </div>
        )}

        {/* Header */}
        <div
          className="card"
          style={{
            padding: '22px 24px',
            marginBottom: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <ProgressRing
              pct={dailyPct}
              completed={summary.dailyCompletedToday}
              total={summary.dailyTotal}
            />
            <div>
              <span className="pill" style={{ marginBottom: 8 }}>{todayKey}</span>
              <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(1.35rem, 2.5vw, 1.75rem)' }}>
                Welcome back, {user?.name?.split(' ')[0]}
              </h1>
              <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '0.9rem' }}>
                {summary.dailyCompletedToday} of {summary.dailyTotal} daily goals completed today
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                setEditingHabit(null);
                setShowModal(true);
              }}
              className="btn btn-primary"
            >
              <Plus size={16} /> New Habit
            </button>
            <Link to="/reports" className="btn btn-secondary">
              <BarChart3 size={16} /> Reports
            </Link>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>Best Streak</span>
              <Flame size={16} color="#F43F5E" />
            </div>
            <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
              {summary.longestStreak} Periods
            </div>
          </div>

          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>Total Check-Ins</span>
              <Target size={16} color="#10B981" />
            </div>
            <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
              {summary.totalCheckIns}
            </div>
          </div>

          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>Total XP</span>
              <Sparkles size={16} color="#4F46E5" />
            </div>
            <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
              {summary.xp} XP
            </div>
          </div>

          <div className="card" style={{ padding: '16px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>Badges</span>
              <Award size={16} color="#F59E0B" />
            </div>
            <div className="font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
              {summary.unlockedBadgesCount} / {summary.totalBadgesCount}
            </div>
          </div>
        </div>

        {/* Active Habits */}
        <section style={{ marginBottom: 26 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Active Habits</h2>
            <Link to="/habits" style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary)' }}>
              Manage All →
            </Link>
          </div>

          {habitsData?.habits?.length === 0 ? (
            <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 8px' }}>No habits yet</h3>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="btn btn-primary"
              >
                <Plus size={16} /> Create Habit
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {habitsData.habits.map((habit) => (
                <HabitCard
                  key={habit._id}
                  habit={habit}
                  busy={busyId === habit._id}
                  onCheckIn={handleCheckIn}
                  onEdit={(h) => {
                    setEditingHabit(h);
                    setShowModal(true);
                  }}
                  onDelete={handleDeleteHabit}
                />
              ))}
            </div>
          )}
        </section>

        {/* Charts */}
        <section className="grid-2" style={{ marginBottom: 20 }}>
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.08rem' }}>7-Day Completion</h3>
            <TrendBarChart data={overview?.trend7 || []} valueKey="completionRate" labelKey="dayLabel" />
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '1.08rem' }}>28-Day Consistency</h3>
            <ConsistencyHeatmap data={overview?.trend28 || []} />
          </div>
        </section>

        <section className="grid-2">
          <div className="card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 14px', fontSize: '1.08rem' }}>Categories (30 Days)</h3>
            <CategoryChart items={overview?.categoryBreakdown || []} />
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>Earned Badges</h3>
              <Link to="/badges" style={{ fontWeight: 600, color: 'var(--primary)', fontSize: '0.86rem' }}>
                View All →
              </Link>
            </div>
            {unlockedBadges.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', margin: 0 }}>
                Complete a habit check-in to unlock your first badge.
              </p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {unlockedBadges.map((b) => (
                  <span key={b.id} className="pill" style={{ padding: '6px 12px', background: 'var(--amber-soft)', color: '#B45309', borderColor: '#FDE68A' }}>
                    <HabitIcon icon={b.icon} size={14} />
                    <span>{b.name}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {showModal && (
        <HabitModal
          initialHabit={editingHabit}
          onClose={() => {
            setShowModal(false);
            setEditingHabit(null);
          }}
          onSave={handleSaveHabit}
        />
      )}
    </main>
  );
}
