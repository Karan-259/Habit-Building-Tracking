export const COLOR_PALETTE = {
  violet: {
    name: 'Indigo',
    main: '#4F46E5',
    soft: '#EEF2FF',
    border: '#C7D2FE',
    text: '#4338CA',
  },
  coral: {
    name: 'Rose',
    main: '#F43F5E',
    soft: '#FFF1F2',
    border: '#FECDD3',
    text: '#E11D48',
  },
  mint: {
    name: 'Emerald',
    main: '#10B981',
    soft: '#ECFDF5',
    border: '#A7F3D0',
    text: '#047857',
  },
  mango: {
    name: 'Amber',
    main: '#F59E0B',
    soft: '#FFFBEB',
    border: '#FDE68A',
    text: '#B45309',
  },
  cyan: {
    name: 'Sky',
    main: '#0EA5E9',
    soft: '#F0F9FF',
    border: '#BAE6FD',
    text: '#0369A1',
  },
  pink: {
    name: 'Fuchsia',
    main: '#EC4899',
    soft: '#FDF2F8',
    border: '#FBCFE8',
    text: '#BE185D',
  },
};

export const HABIT_CATEGORIES = [
  'Study',
  'Coding',
  'Health',
  'Fitness',
  'Mindfulness',
  'Creativity',
];

export const HABIT_ICON_KEYS = [
  { key: 'book', label: 'Study' },
  { key: 'code', label: 'Code' },
  { key: 'droplets', label: 'Water' },
  { key: 'dumbbell', label: 'Fitness' },
  { key: 'brain', label: 'Focus' },
  { key: 'palette', label: 'Create' },
  { key: 'target', label: 'Goal' },
  { key: 'zap', label: 'Energy' },
  { key: 'clock', label: 'Time' },
  { key: 'flame', label: 'Streak' },
];

export function getLocalTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getColorMeta(colorKey) {
  return COLOR_PALETTE[colorKey] || COLOR_PALETTE.violet;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
