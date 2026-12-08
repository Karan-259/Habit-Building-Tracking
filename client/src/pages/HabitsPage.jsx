import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { getColorMeta, getLocalTodayKey } from '../utils/theme.js';
import HabitCard from '../components/HabitCard.jsx';
import HabitModal from '../components/HabitModal.jsx';
import HabitIcon from '../components/HabitIcon.jsx';

export default function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [filterFreq, setFilterFreq] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const todayKey = getLocalTodayKey();

  const loadData = useCallback(async () => {
    try {
      const [hRes, cRes] = await Promise.all([
        apiRequest(`/api/habits?today=${todayKey}`),
        apiRequest('/api/catalog'),
      ]);
      setHabits(hRes.habits || []);
      setTemplates(cRes.templates || []);
    } finally {
      setLoading(false);
    }
  }, [todayKey]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCheckIn(habitId, action) {
    setBusyId(habitId);
    try {
      const res = await apiRequest(`/api/habits/${habitId}/checkin`, {
        method: 'POST',
        body: { action, dateKey: todayKey, today: todayKey },
      });
      setHabits(res.habits || []);
    } finally {
      setBusyId(null);
    }
  }

  async function handleSave(payload) {
    if (editingHabit) {
      const res = await apiRequest(`/api/habits/${editingHabit._id}`, {
        method: 'PATCH',
        body: { ...payload, today: todayKey },
      });
      setHabits(res.habits || []);
    } else {
      const res = await apiRequest('/api/habits', {
        method: 'POST',
        body: { ...payload, today: todayKey },
      });
      setHabits(res.habits || []);
    }
    setEditingHabit(null);
  }

  async function handleDelete(habit) {
    if (!window.confirm(`Delete "${habit.title}"?`)) return;
    const res = await apiRequest(`/api/habits/${habit._id}?today=${todayKey}`, { method: 'DELETE' });
    setHabits(res.habits || []);
  }

  async function handleQuickAddTemplate(templateId) {
    const res = await apiRequest('/api/habits/from-template', {
      method: 'POST',
      body: { templateId, today: todayKey },
    });
    setHabits(res.habits || []);
  }

  const filtered = filterFreq === 'all' ? habits : habits.filter((h) => h.goalFrequency === filterFreq);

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
            marginBottom: 18,
          }}
        >
          <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Habits</h1>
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
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
          {[
            { id: 'all', label: `All (${habits.length})` },
            { id: 'daily', label: 'Daily' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterFreq(tab.id)}
              className={filterFreq === tab.id ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--ink-soft)', fontWeight: 600 }}>
            Loading habits...
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ padding: 32, textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 12px' }}>No {filterFreq === 'all' ? '' : filterFreq} habits</h3>
            <button type="button" onClick={() => setShowModal(true)} className="btn btn-primary">
              <Plus size={16} /> Add Habit
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map((habit) => (
              <HabitCard
                key={habit._id}
                habit={habit}
                busy={busyId === habit._id}
                onCheckIn={handleCheckIn}
                onEdit={(h) => {
                  setEditingHabit(h);
                  setShowModal(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <section style={{ marginTop: 36 }}>
          <h2 style={{ margin: '0 0 14px', fontSize: '1.2rem' }}>Templates</h2>
          <div className="grid-3">
            {templates.map((t) => {
              const meta = getColorMeta(t.color);
              return (
                <div
                  key={t.id}
                  className="card"
                  style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="icon-box" style={{ width: 34, height: 34, background: meta.soft, color: meta.main }}>
                      <HabitIcon icon={t.icon} size={17} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', textTransform: 'capitalize' }}>
                        {t.goalFrequency} • {t.targetCount} {t.unit}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickAddTemplate(t.id)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
              );
            })}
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
          onSave={handleSave}
        />
      )}
    </main>
  );
}
