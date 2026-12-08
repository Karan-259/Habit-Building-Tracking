export const BADGE_CATALOG = [
  {
    id: 'first-step',
    name: 'First Spark',
    icon: '🌱',
    color: 'mint',
    xp: 50,
    description: 'Complete your very first habit check-in.',
    metric: 'totalCheckIns',
    target: 1,
  },
  {
    id: 'habit-architect',
    name: 'Habit Architect',
    icon: '🧱',
    color: 'cyan',
    xp: 75,
    description: 'Create 3 or more active habits in your tracker.',
    metric: 'activeHabits',
    target: 3,
  },
  {
    id: 'three-day-spark',
    name: '3-Day Spark',
    icon: '✨',
    color: 'mango',
    xp: 100,
    description: 'Reach a 3-period streak on any habit.',
    metric: 'maxStreak',
    target: 3,
  },
  {
    id: 'seven-day-flame',
    name: '7-Day Flame',
    icon: '🔥',
    color: 'coral',
    xp: 200,
    description: 'Keep a habit streak burning for 7 periods straight.',
    metric: 'maxStreak',
    target: 7,
  },
  {
    id: 'fourteen-day-hero',
    name: '14-Day Unstoppable',
    icon: '⚡',
    color: 'violet',
    xp: 350,
    description: 'Hit a 14-period consistency streak.',
    metric: 'maxStreak',
    target: 14,
  },
  {
    id: 'thirty-day-legend',
    name: '30-Day Legend',
    icon: '👑',
    color: 'mango',
    xp: 600,
    description: 'Achieve an extraordinary 30-period streak.',
    metric: 'maxStreak',
    target: 30,
  },
  {
    id: 'perfect-day',
    name: 'Perfect Day',
    icon: '🎯',
    color: 'pink',
    xp: 150,
    description: 'Complete every active daily habit on the same day.',
    metric: 'perfectDays',
    target: 1,
  },
  {
    id: 'century-club',
    name: 'Consistency Pro',
    icon: '💯',
    color: 'violet',
    xp: 300,
    description: 'Log 25 or more habit check-ins overall.',
    metric: 'totalCheckIns',
    target: 25,
  },
];

export function evaluateBadgeStats(stats, existingEarned = []) {
  const earnedMap = new Map(existingEarned.map((b) => [b.badgeId, b.unlockedAt]));
  const newlyUnlocked = [];

  const badges = BADGE_CATALOG.map((badge) => {
    const currentValue = stats[badge.metric] || 0;
    const isEligible = currentValue >= badge.target;
    let unlockedAt = earnedMap.get(badge.id) || null;

    if (!unlockedAt && isEligible) {
      unlockedAt = new Date();
      newlyUnlocked.push({ ...badge, unlockedAt });
    }

    return {
      ...badge,
      unlocked: Boolean(unlockedAt),
      unlockedAt,
      progress: Math.min(currentValue, badge.target),
      progressPct: Math.min(100, Math.round((currentValue / badge.target) * 100)),
    };
  });

  return { badges, newlyUnlocked };
}
