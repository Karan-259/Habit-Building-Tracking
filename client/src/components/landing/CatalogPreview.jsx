import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { getColorMeta, getLocalTodayKey } from '../../utils/theme.js';
import HabitIcon from '../HabitIcon.jsx';

const FALLBACK_TEMPLATES = [
  {
    id: 'deep-focus-study',
    title: 'Deep Focus Study Block',
    description: '45-minute distraction-free study sprint.',
    category: 'Study',
    icon: 'book',
    color: 'violet',
    goalFrequency: 'daily',
    targetCount: 1,
    unit: 'session',
  },
  {
    id: 'daily-coding-kata',
    title: 'Solve 1 Coding Problem',
    description: 'Daily algorithm challenge practice.',
    category: 'Coding',
    icon: 'code',
    color: 'coral',
    goalFrequency: 'daily',
    targetCount: 1,
    unit: 'problem',
  },
  {
    id: 'hydrate-eight',
    title: 'Hydrate 8 Glasses',
    description: 'Consistent daily water intake target.',
    category: 'Health',
    icon: 'droplets',
    color: 'cyan',
    goalFrequency: 'daily',
    targetCount: 8,
    unit: 'glasses',
  },
  {
    id: 'cardio-weekly',
    title: 'Active Sweat Session',
    description: '4 workout sessions every week.',
    category: 'Fitness',
    icon: 'dumbbell',
    color: 'mint',
    goalFrequency: 'weekly',
    targetCount: 4,
    unit: 'workouts',
  },
  {
    id: 'mindful-reset',
    title: 'Mindful Breathing & Journal',
    description: '10 minutes of reflection before bed.',
    category: 'Mindfulness',
    icon: 'brain',
    color: 'pink',
    goalFrequency: 'daily',
    targetCount: 1,
    unit: 'entry',
  },
  {
    id: 'monthly-reading',
    title: 'Read Non-Fiction Chapters',
    description: 'Complete 12 chapters each month.',
    category: 'Creativity',
    icon: 'palette',
    color: 'mango',
    goalFrequency: 'monthly',
    targetCount: 12,
    unit: 'chapters',
  },
];

export default function CatalogPreview() {
  const [templates, setTemplates] = useState(FALLBACK_TEMPLATES);
  const [activeCategory, setActiveCategory] = useState('All');
  const [addingId, setAddingId] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest('/api/catalog')
      .then((res) => {
        if (Array.isArray(res.templates) && res.templates.length > 0) {
          setTemplates(res.templates);
        }
      })
      .catch(() => {});
  }, []);

  const categories = ['All', ...Array.from(new Set(templates.map((t) => t.category)))];
  const visible =
    activeCategory === 'All'
      ? templates
      : templates.filter((t) => t.category === activeCategory);

  async function handlePickTemplate(template) {
    if (!user) {
      navigate(`/register?template=${encodeURIComponent(template.id)}`);
      return;
    }

    setAddingId(template.id);
    try {
      await apiRequest('/api/habits/from-template', {
        method: 'POST',
        body: { templateId: template.id, today: getLocalTodayKey() },
      });
      setAddedFeedback(`Added "${template.title}" to your habits.`);
      setTimeout(() => setAddedFeedback(''), 3000);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <section id="catalog" style={{ padding: '48px 0' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: '1.75rem', margin: '0 0 6px' }}>Habit Templates</h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: '0.95rem', margin: 0 }}>
              Start with pre-configured daily, weekly, or monthly goals.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={activeCategory === cat ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {addedFeedback && (
          <div
            className="card"
            style={{
              padding: '10px 16px',
              marginBottom: 16,
              background: 'var(--emerald-soft)',
              borderColor: '#A7F3D0',
              color: '#047857',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            {addedFeedback}
          </div>
        )}

        <div className="grid-3">
          {visible.map((item) => {
            const meta = getColorMeta(item.color);
            return (
              <div
                key={item.id}
                className="card card-hover"
                style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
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
                      <HabitIcon icon={item.icon} size={20} />
                    </div>
                    <span className="pill" style={{ textTransform: 'capitalize' }}>
                      {item.goalFrequency} • {item.targetCount} {item.unit}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>{item.title}</h3>
                  <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: '0.88rem', lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                    {item.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => handlePickTemplate(item)}
                    disabled={addingId === item.id}
                    className="btn btn-secondary btn-sm"
                  >
                    <Plus size={14} />
                    {addingId === item.id ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
