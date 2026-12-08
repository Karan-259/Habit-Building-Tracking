import { Flame } from 'lucide-react';
import { getInitials } from '../../utils/theme.js';

const TESTIMONIALS = [
  {
    name: 'Aarav Patel',
    role: 'CS Junior',
    streak: '28d Coding',
    quote: 'Tracking daily algorithm practice with clear streak milestones made consistency effortless.',
  },
  {
    name: 'Sofia Martinez',
    role: 'Pre-Med Sophomore',
    streak: '4/4 Weekly',
    quote: 'Weekly workout goals kept me consistent during exam weeks without unnecessary burnout.',
  },
  {
    name: 'Liam O’Connor',
    role: 'UX Design Senior',
    streak: '19d Reading',
    quote: 'Clean layout, fast check-ins, and weekly reports that actually show where my time goes.',
  },
];

export default function TestimonialsSection() {
  return (
    <section id="reviews" style={{ padding: '48px 0' }}>
      <div className="container">
        <div style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: '1.75rem', margin: '0 0 6px' }}>Student Feedback</h2>
          <p style={{ color: 'var(--ink-soft)', fontSize: '0.95rem', margin: 0 }}>
            How learners stay consistent every week.
          </p>
        </div>

        <div className="grid-3">
          {TESTIMONIALS.map((t) => (
            <article
              key={t.name}
              className="card"
              style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}
            >
              <p style={{ margin: 0, fontSize: '0.93rem', lineHeight: 1.55, color: 'var(--ink-soft)' }}>
                “{t.quote}”
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: 'var(--ink)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    {getInitials(t.name)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{t.role}</div>
                  </div>
                </div>
                <span className="pill" style={{ background: 'var(--emerald-soft)', color: '#047857', borderColor: '#A7F3D0' }}>
                  <Flame size={12} /> {t.streak}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
