/**
 * Date-key helpers & habit streak/progress engine.
 * All date keys follow YYYY-MM-DD in calendar time without timezone drift.
 */

export function formatDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(dateKey, deltaDays) {
  const dt = parseDateKey(dateKey);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

/** Returns Monday YYYY-MM-DD for the ISO week containing dateKey */
export function getWeekStartKey(dateKey) {
  const dt = parseDateKey(dateKey);
  const day = dt.getUTCDay(); // 0 = Sun, 1 = Mon ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diffToMonday);
  return dt.toISOString().slice(0, 10);
}

export function getMonthKey(dateKey) {
  return dateKey.slice(0, 7); // YYYY-MM
}

export function prevMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 2, 1));
  return dt.toISOString().slice(0, 7);
}

export function nextMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m, 1));
  return dt.toISOString().slice(0, 7);
}

export function getDaysInMonth(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const keys = [];
  for (let d = 1; d <= count; d++) {
    keys.push(`${monthKey}-${String(d).padStart(2, '0')}`);
  }
  return keys;
}

export function getWeekDays(weekStartKey) {
  const days = [];
  for (let i = 0; i < 7; i++) {
    days.push(addDays(weekStartKey, i));
  }
  return days;
}

/**
 * Computes current streak, best streak, period progress, and today's progress for a habit.
 */
export function computeHabitStats(habit, logsForHabit, todayKey) {
  const target = Math.max(1, habit.targetCount || 1);
  const byDate = new Map();
  for (const log of logsForHabit) {
    byDate.set(log.dateKey, (byDate.get(log.dateKey) || 0) + (log.count || 0));
  }

  const todayCount = byDate.get(todayKey) || 0;
  let periodProgress = 0;
  let completedCurrentPeriod = false;
  let currentStreak = 0;
  let bestStreak = 0;

  if (habit.goalFrequency === 'daily') {
    periodProgress = todayCount;
    completedCurrentPeriod = todayCount >= target;

    const completedDays = [];
    for (const [dKey, count] of byDate.entries()) {
      if (count >= target && dKey <= todayKey) {
        completedDays.push(dKey);
      }
    }
    completedDays.sort();
    const completedSet = new Set(completedDays);

    // Current streak: count backwards from today (or yesterday if today isn't completed yet)
    let cursor = completedSet.has(todayKey) ? todayKey : addDays(todayKey, -1);
    while (completedSet.has(cursor)) {
      currentStreak++;
      cursor = addDays(cursor, -1);
    }

    // Best streak across history
    let run = 0;
    let prev = null;
    for (const dKey of completedDays) {
      if (prev && addDays(prev, 1) === dKey) {
        run++;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prev = dKey;
    }
  } else if (habit.goalFrequency === 'weekly') {
    const byWeek = new Map();
    for (const [dKey, count] of byDate.entries()) {
      if (dKey > todayKey) continue;
      const wKey = getWeekStartKey(dKey);
      byWeek.set(wKey, (byWeek.get(wKey) || 0) + count);
    }

    const thisWeek = getWeekStartKey(todayKey);
    periodProgress = byWeek.get(thisWeek) || 0;
    completedCurrentPeriod = periodProgress >= target;

    const completedWeeks = [];
    for (const [wKey, total] of byWeek.entries()) {
      if (total >= target) completedWeeks.push(wKey);
    }
    completedWeeks.sort();
    const weekSet = new Set(completedWeeks);

    let cursor = weekSet.has(thisWeek) ? thisWeek : addDays(thisWeek, -7);
    while (weekSet.has(cursor)) {
      currentStreak++;
      cursor = addDays(cursor, -7);
    }

    let run = 0;
    let prev = null;
    for (const wKey of completedWeeks) {
      if (prev && addDays(prev, 7) === wKey) {
        run++;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prev = wKey;
    }
  } else {
    // monthly
    const byMonth = new Map();
    for (const [dKey, count] of byDate.entries()) {
      if (dKey > todayKey) continue;
      const mKey = getMonthKey(dKey);
      byMonth.set(mKey, (byMonth.get(mKey) || 0) + count);
    }

    const thisMonth = getMonthKey(todayKey);
    periodProgress = byMonth.get(thisMonth) || 0;
    completedCurrentPeriod = periodProgress >= target;

    const completedMonths = [];
    for (const [mKey, total] of byMonth.entries()) {
      if (total >= target) completedMonths.push(mKey);
    }
    completedMonths.sort();
    const monthSet = new Set(completedMonths);

    let cursor = monthSet.has(thisMonth) ? thisMonth : prevMonthKey(thisMonth);
    while (monthSet.has(cursor)) {
      currentStreak++;
      cursor = prevMonthKey(cursor);
    }

    let run = 0;
    let prev = null;
    for (const mKey of completedMonths) {
      if (prev && nextMonthKey(prev) === mKey) {
        run++;
      } else {
        run = 1;
      }
      if (run > bestStreak) bestStreak = run;
      prev = mKey;
    }
  }

  const totalCheckIns = Array.from(byDate.values()).filter((c) => c > 0).length;

  return {
    todayCount,
    todayCompleted: todayCount > 0 && (habit.goalFrequency !== 'daily' || todayCount >= target),
    periodProgress,
    periodTarget: target,
    periodPct: Math.min(100, Math.round((periodProgress / target) * 100)),
    completedCurrentPeriod,
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    totalCheckIns,
  };
}

/**
 * Counts how many days the user completed ALL active daily habits.
 */
export function countPerfectDays(dailyHabits, logs, todayKey) {
  if (!dailyHabits.length) return 0;
  const dateHabitCount = new Map(); // dateKey -> Map<habitId, count>
  for (const log of logs) {
    if (log.dateKey > todayKey) continue;
    if (!dateHabitCount.has(log.dateKey)) {
      dateHabitCount.set(log.dateKey, new Map());
    }
    const hMap = dateHabitCount.get(log.dateKey);
    const idStr = String(log.habitId);
    hMap.set(idStr, (hMap.get(idStr) || 0) + (log.count || 0));
  }

  let perfectDays = 0;
  for (const [, hMap] of dateHabitCount.entries()) {
    const allDone = dailyHabits.every((h) => {
      const count = hMap.get(String(h._id)) || 0;
      return count >= Math.max(1, h.targetCount || 1);
    });
    if (allDone) perfectDays++;
  }
  return perfectDays;
}
