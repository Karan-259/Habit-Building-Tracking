import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import { addDays, formatDateKey } from './habitEngine.js';
import { getUserHabitsAndBadges } from './userStats.js';

export const DEMO_EMAIL = 'maya@habitpop.edu';
export const DEMO_PASSWORD = 'password123';

export async function ensureDemoUserSeeded() {
  const existing = await User.findOne({ email: DEMO_EMAIL });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const demoUser = await User.create({
    name: 'Maya Lin',
    email: DEMO_EMAIL,
    passwordHash,
    avatarEmoji: '🦊',
    tagline: 'CS Sophomore • Chasing 30-day focus streaks',
    xp: 420,
  });

  const starterHabits = [
    {
      title: 'Deep Focus Study Block',
      description: '45 mins phone-free Pomodoro session on core coursework',
      category: 'Study',
      icon: '📚',
      color: 'violet',
      goalFrequency: 'daily',
      targetCount: 1,
      unit: 'session',
    },
    {
      title: 'Hydrate 8 Glasses',
      description: 'Keep energy sharp between lectures and lab work',
      category: 'Health',
      icon: '💧',
      color: 'cyan',
      goalFrequency: 'daily',
      targetCount: 8,
      unit: 'glasses',
    },
    {
      title: 'Solve 1 Coding Problem',
      description: 'Daily algorithms & data structures practice',
      category: 'Coding',
      icon: '💻',
      color: 'coral',
      goalFrequency: 'daily',
      targetCount: 1,
      unit: 'problem',
    },
    {
      title: 'Evening Walk or Workout',
      description: 'Move for at least 30 minutes four times a week',
      category: 'Fitness',
      icon: '🏃‍♀️',
      color: 'mint',
      goalFrequency: 'weekly',
      targetCount: 4,
      unit: 'workouts',
    },
    {
      title: 'Mindful Journal Entry',
      description: 'Reflect on wins and reset before sleep',
      category: 'Mindfulness',
      icon: '🧘',
      color: 'pink',
      goalFrequency: 'daily',
      targetCount: 1,
      unit: 'entry',
    },
    {
      title: 'Read Non-Fiction Chapters',
      description: 'Read 12 chapters across the month for broader learning',
      category: 'Creativity',
      icon: '🎨',
      color: 'mango',
      goalFrequency: 'monthly',
      targetCount: 12,
      unit: 'chapters',
    },
  ];

  const createdHabits = await Habit.insertMany(
    starterHabits.map((h) => ({ ...h, userId: demoUser._id }))
  );

  const todayKey = formatDateKey();
  const logsToInsert = [];

  // Seed rich 28-day history so streaks, charts, and weekly/monthly reports shine immediately
  for (let offset = 27; offset >= 1; offset--) {
    const dKey = addDays(todayKey, -offset);

    // Habit 0: Deep Focus Study — strong 10-day current streak + earlier completions
    if (offset <= 10 || offset % 2 === 0) {
      logsToInsert.push({
        userId: demoUser._id,
        habitId: createdHabits[0]._id,
        dateKey: dKey,
        count: 1,
        completed: true,
      });
    }

    // Habit 1: Hydration — 8 glasses most days, 6-day current streak
    if (offset <= 6 || offset % 3 !== 0) {
      logsToInsert.push({
        userId: demoUser._id,
        habitId: createdHabits[1]._id,
        dateKey: dKey,
        count: offset <= 6 ? 8 : offset % 2 === 0 ? 8 : 5,
        completed: offset <= 6 || offset % 2 === 0,
      });
    }

    // Habit 2: Coding Problem — 14-day streak!
    if (offset <= 14 || offset % 4 === 1) {
      logsToInsert.push({
        userId: demoUser._id,
        habitId: createdHabits[2]._id,
        dateKey: dKey,
        count: 1,
        completed: true,
      });
    }

    // Habit 3: Weekly workouts (~4x/week)
    if (offset % 2 === 1 && offset <= 25) {
      logsToInsert.push({
        userId: demoUser._id,
        habitId: createdHabits[3]._id,
        dateKey: dKey,
        count: 1,
        completed: true,
      });
    }

    // Habit 4: Mindful Journal — 5-day streak + scattered days
    if (offset <= 5 || offset % 3 === 1) {
      logsToInsert.push({
        userId: demoUser._id,
        habitId: createdHabits[4]._id,
        dateKey: dKey,
        count: 1,
        completed: true,
      });
    }

    // Habit 5: Monthly reading chapters
    if (offset % 3 === 0) {
      logsToInsert.push({
        userId: demoUser._id,
        habitId: createdHabits[5]._id,
        dateKey: dKey,
        count: 1,
        completed: true,
      });
    }
  }

  // Log partial progress for today so the user still has fun habits left to check off!
  logsToInsert.push(
    {
      userId: demoUser._id,
      habitId: createdHabits[1]._id,
      dateKey: todayKey,
      count: 6,
      completed: false,
    },
    {
      userId: demoUser._id,
      habitId: createdHabits[2]._id,
      dateKey: todayKey,
      count: 1,
      completed: true,
    }
  );

  await HabitLog.insertMany(logsToInsert);
  await getUserHabitsAndBadges(demoUser._id, todayKey);
  console.log(`[Seed] Demo student account ready (${DEMO_EMAIL} / ${DEMO_PASSWORD})`);
  return demoUser;
}
