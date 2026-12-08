import { Router } from 'express';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import { requireAuth } from '../middleware/auth.js';
import {
  addDays,
  formatDateKey,
  getDaysInMonth,
  getMonthKey,
  getWeekDays,
  getWeekStartKey,
  parseDateKey,
} from '../utils/habitEngine.js';
import { getUserHabitsAndBadges } from '../utils/userStats.js';

const router = Router();
router.use(requireAuth);

function resolveDateKey(candidate) {
  if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
    return candidate;
  }
  return formatDateKey();
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function shortDayLabel(dateKey) {
  const dt = parseDateKey(dateKey);
  return WEEKDAY_LABELS[dt.getUTCDay()];
}

function formatReadableRange(startKey, endKey) {
  const s = parseDateKey(startKey);
  const e = parseDateKey(endKey);
  const sMonth = MONTH_NAMES[s.getUTCMonth()].slice(0, 3);
  const eMonth = MONTH_NAMES[e.getUTCMonth()].slice(0, 3);
  return `${sMonth} ${s.getUTCDate()} – ${eMonth} ${e.getUTCDate()}, ${e.getUTCFullYear()}`;
}

/**
 * Dashboard visual charts endpoint:
 * - last 7 days completion % + check-ins
 * - last 28 days heatmap + daily completion trend
 * - category breakdown
 */
router.get('/overview', async (req, res) => {
  try {
    const todayKey = resolveDateKey(req.query.today);
    const [habits, logs, fullData] = await Promise.all([
      Habit.find({ userId: req.user._id, archived: false }).lean(),
      HabitLog.find({
        userId: req.user._id,
        dateKey: { $gte: addDays(todayKey, -29), $lte: todayKey },
      }).lean(),
      getUserHabitsAndBadges(req.user._id, todayKey),
    ]);

    const dailyHabits = habits.filter((h) => h.goalFrequency === 'daily');
    const logsByDateHabit = new Map();
    const checkInsByDate = new Map();

    for (const log of logs) {
      if (!logsByDateHabit.has(log.dateKey)) {
        logsByDateHabit.set(log.dateKey, new Map());
      }
      const hMap = logsByDateHabit.get(log.dateKey);
      hMap.set(String(log.habitId), (hMap.get(String(log.habitId)) || 0) + (log.count || 0));
      if (log.count > 0) {
        checkInsByDate.set(log.dateKey, (checkInsByDate.get(log.dateKey) || 0) + 1);
      }
    }

    const trend28 = [];
    for (let offset = 27; offset >= 0; offset--) {
      const dKey = addDays(todayKey, -offset);
      const hMap = logsByDateHabit.get(dKey) || new Map();

      let completedDaily = 0;
      for (const h of dailyHabits) {
        if ((hMap.get(String(h._id)) || 0) >= Math.max(1, h.targetCount || 1)) {
          completedDaily++;
        }
      }

      const activeLogsCount = checkInsByDate.get(dKey) || 0;
      const denom = dailyHabits.length || Math.max(1, habits.length);
      const rate = habits.length
        ? Math.min(100, Math.round(((dailyHabits.length ? completedDaily : activeLogsCount) / denom) * 100))
        : 0;

      trend28.push({
        dateKey: dKey,
        dayLabel: shortDayLabel(dKey),
        shortDate: dKey.slice(5),
        completedDaily,
        totalDaily: dailyHabits.length,
        totalCheckIns: activeLogsCount,
        completionRate: rate,
      });
    }

    const trend7 = trend28.slice(-7);

    // Category breakdown across last 30 days
    const categoryStatsMap = new Map();
    for (const h of habits) {
      if (!categoryStatsMap.has(h.category)) {
        categoryStatsMap.set(h.category, { category: h.category, habitsCount: 0, checkIns: 0, color: h.color });
      }
      categoryStatsMap.get(h.category).habitsCount++;
    }
    const habitById = new Map(habits.map((h) => [String(h._id), h]));
    for (const log of logs) {
      if (log.count <= 0) continue;
      const habit = habitById.get(String(log.habitId));
      if (!habit) continue;
      const entry = categoryStatsMap.get(habit.category);
      if (entry) entry.checkIns++;
    }

    return res.json({
      todayKey,
      summary: fullData.summary,
      trend7,
      trend28,
      categoryBreakdown: Array.from(categoryStatsMap.values()),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to generate overview charts.', error: err.message });
  }
});

/**
 * Weekly and Monthly detailed reports endpoint.
 * Query: ?type=weekly|monthly&date=YYYY-MM-DD
 */
router.get('/period', async (req, res) => {
  try {
    const type = req.query.type === 'monthly' ? 'monthly' : 'weekly';
    const anchorDate = resolveDateKey(req.query.date);

    let dateKeys = [];
    let periodLabel = '';
    let prevAnchor = '';
    let nextAnchor = '';

    if (type === 'weekly') {
      const weekStart = getWeekStartKey(anchorDate);
      dateKeys = getWeekDays(weekStart);
      periodLabel = formatReadableRange(dateKeys[0], dateKeys[6]);
      prevAnchor = addDays(weekStart, -7);
      nextAnchor = addDays(weekStart, 7);
    } else {
      const monthKey = getMonthKey(anchorDate);
      dateKeys = getDaysInMonth(monthKey);
      const [y, m] = monthKey.split('-').map(Number);
      periodLabel = `${MONTH_NAMES[m - 1]} ${y}`;
      const prevDt = new Date(Date.UTC(y, m - 2, 1));
      const nextDt = new Date(Date.UTC(y, m, 1));
      prevAnchor = prevDt.toISOString().slice(0, 10);
      nextAnchor = nextDt.toISOString().slice(0, 10);
    }

    const startKey = dateKeys[0];
    const endKey = dateKeys[dateKeys.length - 1];

    const [habits, logs] = await Promise.all([
      Habit.find({ userId: req.user._id, archived: false }).sort({ createdAt: 1 }).lean(),
      HabitLog.find({
        userId: req.user._id,
        dateKey: { $gte: startKey, $lte: endKey },
      }).lean(),
    ]);

    const logMatrix = new Map(); // habitId -> Map<dateKey, count>
    for (const log of logs) {
      const hKey = String(log.habitId);
      if (!logMatrix.has(hKey)) logMatrix.set(hKey, new Map());
      logMatrix.get(hKey).set(log.dateKey, (logMatrix.get(hKey).get(log.dateKey) || 0) + (log.count || 0));
    }

    const numDays = dateKeys.length;
    const habitReports = habits.map((habit) => {
      const dMap = logMatrix.get(String(habit._id)) || new Map();
      let achievedUnits = 0;
      let activeDays = 0;

      const dailySeries = dateKeys.map((dKey) => {
        const count = dMap.get(dKey) || 0;
        achievedUnits += count;
        if (count > 0) activeDays++;
        return { dateKey: dKey, count };
      });

      let expectedUnits = habit.targetCount;
      if (habit.goalFrequency === 'daily') {
        expectedUnits = habit.targetCount * numDays;
      } else if (habit.goalFrequency === 'weekly') {
        expectedUnits = type === 'weekly' ? habit.targetCount : habit.targetCount * 4;
      } else if (habit.goalFrequency === 'monthly') {
        expectedUnits = type === 'monthly' ? habit.targetCount : Math.max(1, Math.round(habit.targetCount / 4));
      }

      const completionPct = expectedUnits > 0 ? Math.min(100, Math.round((achievedUnits / expectedUnits) * 100)) : 0;

      return {
        habitId: habit._id,
        title: habit.title,
        icon: habit.icon,
        color: habit.color,
        category: habit.category,
        goalFrequency: habit.goalFrequency,
        targetCount: habit.targetCount,
        unit: habit.unit,
        achievedUnits,
        expectedUnits,
        activeDays,
        completionPct,
        dailySeries,
      };
    });

    const dailySeries = dateKeys.map((dKey) => {
      let totalActions = 0;
      let habitsTouched = 0;
      for (const h of habits) {
        const c = logMatrix.get(String(h._id))?.get(dKey) || 0;
        totalActions += c;
        if (c > 0) habitsTouched++;
      }
      const completionRate = habits.length ? Math.round((habitsTouched / habits.length) * 100) : 0;
      return {
        dateKey: dKey,
        label: type === 'weekly' ? shortDayLabel(dKey) : dKey.slice(8),
        shortDate: dKey.slice(5),
        habitsTouched,
        totalActions,
        completionRate,
      };
    });

    const avgCompletionPct = habitReports.length
      ? Math.round(habitReports.reduce((sum, h) => sum + h.completionPct, 0) / habitReports.length)
      : 0;
    const totalCheckIns = logs.filter((l) => l.count > 0).length;

    const sortedByPct = [...habitReports].sort((a, b) => b.completionPct - a.completionPct);
    const topHabit = sortedByPct[0] || null;
    const needsFocusHabit = sortedByPct.length > 1 ? sortedByPct[sortedByPct.length - 1] : null;

    return res.json({
      type,
      periodLabel,
      startKey,
      endKey,
      prevAnchor,
      nextAnchor,
      totalHabits: habits.length,
      totalCheckIns,
      avgCompletionPct,
      topHabit,
      needsFocusHabit,
      dailySeries,
      habitReports,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to generate period report.', error: err.message });
  }
});

export default router;
