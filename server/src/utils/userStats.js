import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import User from '../models/User.js';
import { computeHabitStats, countPerfectDays, formatDateKey } from './habitEngine.js';
import { evaluateBadgeStats } from './badges.js';

export async function getUserHabitsAndBadges(userId, todayKey = formatDateKey()) {
  const [habits, logs, user] = await Promise.all([
    Habit.find({ userId, archived: false }).sort({ createdAt: 1 }).lean(),
    HabitLog.find({ userId }).lean(),
    User.findById(userId),
  ]);

  if (!user) return null;

  const logsByHabit = new Map();
  for (const log of logs) {
    const key = String(log.habitId);
    if (!logsByHabit.has(key)) logsByHabit.set(key, []);
    logsByHabit.get(key).push(log);
  }

  let maxStreak = 0;
  let totalCheckIns = 0;

  const enrichedHabits = habits.map((habit) => {
    const hLogs = logsByHabit.get(String(habit._id)) || [];
    const stats = computeHabitStats(habit, hLogs, todayKey);
    if (stats.bestStreak > maxStreak) maxStreak = stats.bestStreak;
    totalCheckIns += stats.totalCheckIns;
    return {
      ...habit,
      stats,
    };
  });

  const dailyHabits = habits.filter((h) => h.goalFrequency === 'daily');
  const perfectDays = countPerfectDays(dailyHabits, logs, todayKey);

  const badgeStats = {
    totalCheckIns,
    activeHabits: habits.length,
    maxStreak,
    perfectDays,
  };

  const { badges, newlyUnlocked } = evaluateBadgeStats(badgeStats, user.earnedBadges);

  if (newlyUnlocked.length > 0) {
    let bonusXp = 0;
    for (const b of newlyUnlocked) {
      user.earnedBadges.push({ badgeId: b.id, unlockedAt: b.unlockedAt });
      bonusXp += b.xp;
    }
    user.xp = (user.xp || 0) + bonusXp;
    await user.save();
  }

  return {
    habits: enrichedHabits,
    badges,
    newlyUnlocked,
    summary: {
      totalHabits: habits.length,
      dailyCompletedToday: enrichedHabits.filter((h) => h.goalFrequency === 'daily' && h.stats.completedCurrentPeriod).length,
      dailyTotal: dailyHabits.length,
      longestStreak: maxStreak,
      activeStreakSum: enrichedHabits.reduce((sum, h) => sum + h.stats.currentStreak, 0),
      totalCheckIns,
      perfectDays,
      xp: user.xp || 0,
      unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
      totalBadgesCount: badges.length,
    },
  };
}
