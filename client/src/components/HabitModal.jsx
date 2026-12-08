import { useState } from 'react';
import { X } from 'lucide-react';
import { COLOR_PALETTE, HABIT_CATEGORIES, HABIT_ICON_KEYS } from '../utils/theme.js';
import HabitIcon from './HabitIcon.jsx';

export default function HabitModal({ initialHabit = null, onClose, onSave }) {
  const [title, setTitle] = useState(initialHabit?.title || '');
  const [description, setDescription] = useState(initialHabit?.description || '');
  const [category, setCategory] = useState(initialHabit?.category || 'Study');
  const [icon, setIcon] = useState(initialHabit?.icon || 'book');
  const [color, setColor] = useState(initialHabit?.color || 'violet');
  const [goalFrequency, setGoalFrequency] = useState(initialHabit?.goalFrequency || 'daily');
  const [targetCount, setTargetCount] = useState(initialHabit?.targetCount || 1);
  const [unit, setUnit] = useState(initialHabit?.unit || 'times');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        category,
        icon,
        color,
        goalFrequency,
        targetCount: Math.max(1, Number(targetCount) || 1),
        unit: unit.trim() || 'times',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save habit.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
            {initialHabit ? 'Edit Habit' : 'New Habit'}
          </h2>
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              background: 'var(--rose-soft)',
              border: '1px solid #FECDD3',
              color: '#E11D48',
              fontSize: '0.86rem',
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deep Focus Study"
              className="input"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Note (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief target note"
              className="input"
            />
          </div>

          <div className="grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="select">
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Frequency</label>
              <select value={goalFrequency} onChange={(e) => setGoalFrequency(e.target.value)} className="select">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
                Target / {goalFrequency === 'daily' ? 'Day' : goalFrequency === 'weekly' ? 'Week' : 'Month'}
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={targetCount}
                onChange={(e) => setTargetCount(e.target.value)}
                className="input"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="sessions, glasses, pages"
                className="input"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {HABIT_ICON_KEYS.map((item) => {
                const selected = icon === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setIcon(item.key)}
                    className={selected ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                    style={{ padding: '7px 10px' }}
                    title={item.label}
                  >
                    <HabitIcon icon={item.key} size={16} />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>Accent</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {Object.entries(COLOR_PALETTE).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: meta.main,
                    border: color === key ? '2px solid var(--ink)' : '2px solid #fff',
                    boxShadow: color === key ? '0 0 0 2px var(--border-strong)' : '0 1px 3px rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                  }}
                  title={meta.name}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Saving...' : initialHabit ? 'Save' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
