import { Check, Edit3, Flame, Minus, Plus, Trash2, Trophy } from 'lucide-react';
import { getColorMeta } from '../utils/theme.js';
import HabitIcon from './HabitIcon.jsx';

export default function HabitCard({ habit, onCheckIn, onEdit, onDelete, busy }) {
  const meta = getColorMeta(habit.color);
  const { stats } = habit;
  const isDaily = habit.goalFrequency === 'daily';
  const showStepper = habit.targetCount > 1 && isDaily;
  const periodLabel =
    habit.goalFrequency === 'daily'
      ? 'Today'
      : habit.goalFrequency === 'weekly'
      ? 'Week'
      : 'Month';

  return (
    <div
      className="card card-hover"
      style={{ padding: '18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              className="icon-box"
              style={{
                width: 40,
                height: 40,
                background: meta.soft,
                color: meta.main,
                border: `1px solid ${meta.border}`,
              }}
            >
              <HabitIcon icon={habit.icon} size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                <span className="pill" style={{ background: meta.soft, color: meta.text, borderColor: meta.border, fontSize: '0.7rem', padding: '2px 8px' }}>
                  {habit.category}
                </span>
                <span className="pill" style={{ fontSize: '0.7rem', padding: '2px 8px', textTransform: 'capitalize' }}>
                  {habit.goalFrequency}
                </span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.03rem', lineHeight: 1.3 }}>{habit.title}</h3>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 4 }}>
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(habit)}
                className="btn btn-secondary btn-sm"
                style={{ padding: '6px 8px' }}
                title="Edit habit"
              >
                <Edit3 size={13} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(habit)}
                className="btn btn-secondary btn-sm"
                style={{ padding: '6px 8px', color: '#E11D48' }}
                title="Delete habit"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>

        {habit.description && (
          <p style={{ margin: '0 0 12px', color: 'var(--ink-soft)', fontSize: '0.84rem', lineHeight: 1.45 }}>
            {habit.description}
          </p>
        )}

        <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '10px 12px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>
            <span style={{ color: 'var(--ink-muted)' }}>{periodLabel} Goal</span>
            <span style={{ color: 'var(--ink)' }}>
              {stats.periodProgress} / {stats.periodTarget} {habit.unit} ({stats.periodPct}%)
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 999, background: '#E2E8F0', overflow: 'hidden' }}>
            <div
              style={{
                width: `${stats.periodPct}%`,
                height: '100%',
                borderRadius: 999,
                background: meta.main,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span className="pill" style={{ background: 'var(--rose-soft)', color: '#E11D48', borderColor: '#FECDD3' }}>
            <Flame size={12} /> {stats.currentStreak}
            {habit.goalFrequency === 'daily' ? 'd' : habit.goalFrequency === 'weekly' ? 'w' : 'm'}
          </span>
          <span className="pill" style={{ background: 'var(--amber-soft)', color: '#B45309', borderColor: '#FDE68A' }}>
            <Trophy size={12} /> {stats.bestStreak}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {showStepper ? (
            <>
              <button
                type="button"
                disabled={busy || stats.todayCount <= 0}
                onClick={() => onCheckIn(habit._id, 'decrement')}
                className="btn btn-secondary btn-sm"
                style={{ padding: '6px 8px' }}
                title="Decrease"
              >
                <Minus size={14} />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onCheckIn(habit._id, 'increment')}
                className={stats.completedCurrentPeriod ? 'btn btn-success btn-sm' : 'btn btn-primary btn-sm'}
              >
                <Plus size={14} />
                {stats.todayCount}/{habit.targetCount}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => onCheckIn(habit._id, isDaily ? 'toggle' : stats.todayCount > 0 ? 'decrement' : 'increment')}
              className={
                (isDaily ? stats.completedCurrentPeriod : stats.todayCount > 0)
                  ? 'btn btn-success btn-sm'
                  : 'btn btn-primary btn-sm'
              }
            >
              <Check size={14} strokeWidth={2.5} />
              {(isDaily ? stats.completedCurrentPeriod : stats.todayCount > 0)
                ? 'Done'
                : isDaily
                ? 'Complete'
                : '+1 Today'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
