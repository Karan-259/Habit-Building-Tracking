import { useState } from 'react';
import { getColorMeta } from '../utils/theme.js';

export function ProgressRing({ pct = 0, completed = 0, total = 0 }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, pct)) / 100) * circumference;

  return (
    <svg width="124" height="124" viewBox="0 0 124 124" style={{ flexShrink: 0 }}>
      <circle cx="62" cy="62" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="10" />
      <circle
        cx="62"
        cy="62"
        r={radius}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 62 62)"
        style={{ transition: 'stroke-dashoffset 0.45s ease' }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <text x="62" y="60" textAnchor="middle" fontFamily="Plus Jakarta Sans" fontSize="22" fontWeight="700" fill="#0F172A">
        {pct}%
      </text>
      <text x="62" y="77" textAnchor="middle" fontFamily="Inter" fontSize="10" fontWeight="600" fill="#64748B">
        {completed}/{total} DAILY
      </text>
    </svg>
  );
}

export function TrendBarChart({ data = [], valueKey = 'completionRate', labelKey = 'dayLabel', height = 160 }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data.length) {
    return <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>No data yet.</p>;
  }

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
          gap: data.length > 14 ? 4 : 10,
          alignItems: 'end',
          height,
          paddingTop: 24,
        }}
      >
        {data.map((item, idx) => {
          const val = Math.min(100, Math.max(0, item[valueKey] || 0));
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.dateKey || idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: '100%',
                position: 'relative',
                gap: 6,
              }}
            >
              {isHovered && (
                <div
                  style={{
                    position: 'absolute',
                    top: -6,
                    background: 'var(--ink)',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: 6,
                    whiteSpace: 'nowrap',
                    zIndex: 5,
                  }}
                >
                  {item.shortDate || item[labelKey]}: {val}%
                </div>
              )}
              <div
                style={{
                  width: '100%',
                  maxWidth: data.length > 14 ? 16 : 30,
                  height: `${Math.max(6, (val / 100) * (height - 44))}px`,
                  borderRadius: 6,
                  background: val >= 80 ? 'var(--emerald)' : val >= 40 ? 'var(--primary)' : '#CBD5E1',
                  opacity: isHovered ? 0.88 : 1,
                  transition: 'height 0.3s ease, opacity 0.15s ease',
                }}
              />
              <span
                style={{
                  fontSize: data.length > 14 ? '0.64rem' : '0.74rem',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                }}
              >
                {item[labelKey]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ConsistencyHeatmap({ data = [] }) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6 }}>
        {data.map((day) => {
          const rate = day.completionRate || 0;
          let bg = '#F1F5F9';
          let color = '#64748B';
          let border = '#E2E8F0';
          if (rate >= 85) {
            bg = '#10B981';
            color = '#FFFFFF';
            border = '#10B981';
          } else if (rate >= 50) {
            bg = '#4F46E5';
            color = '#FFFFFF';
            border = '#4F46E5';
          } else if (rate > 0) {
            bg = '#E0E7FF';
            color = '#3730A3';
            border = '#C7D2FE';
          }

          return (
            <div
              key={day.dateKey}
              title={`${day.dateKey}: ${rate}% (${day.totalCheckIns} check-ins)`}
              style={{
                borderRadius: 8,
                padding: '7px 4px',
                textAlign: 'center',
                background: bg,
                color,
                border: `1px solid ${border}`,
                fontSize: '0.72rem',
                fontWeight: 600,
              }}
            >
              {day.dateKey.slice(8)}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 10, fontSize: '0.72rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#F1F5F9', border: '1px solid #E2E8F0' }} /> 0%
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#E0E7FF' }} /> 1–49%
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#4F46E5' }} /> 50–84%
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#10B981' }} /> 85–100%
        </span>
      </div>
    </div>
  );
}

export function CategoryChart({ items = [] }) {
  const maxVal = Math.max(1, ...items.map((i) => i.checkIns || 0));

  if (!items.length) {
    return <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>No category data yet.</p>;
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {items.map((item) => {
        const meta = getColorMeta(item.color);
        const pct = Math.round(((item.checkIns || 0) / maxVal) * 100);
        return (
          <div key={item.category}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
              <span>{item.category} ({item.habitsCount})</span>
              <span style={{ color: 'var(--ink-soft)' }}>{item.checkIns} check-ins</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: '#E2E8F0', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.max(5, pct)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: meta.main,
                  transition: 'width 0.35s ease',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
