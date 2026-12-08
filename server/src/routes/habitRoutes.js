import { Router } from 'express';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { formatDateKey } from '../utils/habitEngine.js';
import { getUserHabitsAndBadges } from '../utils/userStats.js';
import { CATALOG_TEMPLATES } from '../utils/catalogTemplates.js';

const router = Router();

router.use(requireAuth);

function resolveDateKey(candidate) {
  if (typeof candidate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
    return candidate;
  }
  return formatDateKey();
}

router.get('/', async (req, res) => {
  try {
    const todayKey = resolveDateKey(req.query.today);
    const data = await getUserHabitsAndBadges(req.user._id, todayKey);
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load habits.', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      icon,
      color,
      goalFrequency,
      targetCount,
      unit,
      today,
    } = req.body || {};

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Habit title is required.' });
    }

    const parsedTarget = Math.max(1, Math.min(100, Number(targetCount) || 1));

    const habit = await Habit.create({
      userId: req.user._id,
      title: title.trim(),
      description: description?.trim() || '',
      category: category || 'Study',
      icon: icon || '✨',
      color: color || 'violet',
      goalFrequency: ['daily', 'weekly', 'monthly'].includes(goalFrequency) ? goalFrequency : 'daily',
      targetCount: parsedTarget,
      unit: unit?.trim() || 'times',
    });

    const data = await getUserHabitsAndBadges(req.user._id, resolveDateKey(today));
    const createdEnriched = data.habits.find((h) => String(h._id) === String(habit._id));

    return res.status(201).json({
      habit: createdEnriched,
      ...data,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create habit.', error: err.message });
  }
});

router.post('/from-template', async (req, res) => {
  try {
    const { templateId, today } = req.body || {};
    const template = CATALOG_TEMPLATES.find((t) => t.id === templateId);
    if (!template) {
      return res.status(404).json({ message: 'Catalog template not found.' });
    }

    const habit = await Habit.create({
      userId: req.user._id,
      title: template.title,
      description: template.description,
      category: template.category,
      icon: template.icon,
      color: template.color,
      goalFrequency: template.goalFrequency,
      targetCount: template.targetCount,
      unit: template.unit,
    });

    const data = await getUserHabitsAndBadges(req.user._id, resolveDateKey(today));
    return res.status(201).json({
      habit: data.habits.find((h) => String(h._id) === String(habit._id)),
      ...data,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to add template habit.', error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    const { title, description, category, icon, color, goalFrequency, targetCount, unit, today } =
      req.body || {};

    if (title !== undefined) {
      if (!title.trim()) return res.status(400).json({ message: 'Habit title cannot be empty.' });
      habit.title = title.trim();
    }
    if (description !== undefined) habit.description = description.trim();
    if (category !== undefined) habit.category = category;
    if (icon !== undefined) habit.icon = icon;
    if (color !== undefined) habit.color = color;
    if (['daily', 'weekly', 'monthly'].includes(goalFrequency)) habit.goalFrequency = goalFrequency;
    if (targetCount !== undefined) habit.targetCount = Math.max(1, Math.min(100, Number(targetCount) || 1));
    if (unit !== undefined) habit.unit = unit.trim() || 'times';

    await habit.save();
    const data = await getUserHabitsAndBadges(req.user._id, resolveDateKey(today));
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update habit.', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' });
    }
    await HabitLog.deleteMany({ habitId: habit._id, userId: req.user._id });

    const data = await getUserHabitsAndBadges(req.user._id, resolveDateKey(req.query.today));
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete habit.', error: err.message });
  }
});

router.post('/:id/checkin', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) {
      return res.status(404).json({ message: 'Habit not found.' });
    }

    const { action = 'toggle', dateKey: rawDateKey, count: requestedCount, note, today } = req.body || {};
    const dateKey = resolveDateKey(rawDateKey || today);
    const todayKey = resolveDateKey(today || dateKey);

    let log = await HabitLog.findOne({ habitId: habit._id, dateKey });
    const prevCount = log ? log.count : 0;
    let nextCount = prevCount;

    const dailyStepTarget = habit.goalFrequency === 'daily' ? habit.targetCount : 1;

    if (action === 'increment') {
      nextCount = prevCount + 1;
    } else if (action === 'decrement') {
      nextCount = Math.max(0, prevCount - 1);
    } else if (action === 'set') {
      nextCount = Math.max(0, Number(requestedCount) || 0);
    } else {
      // toggle
      nextCount = prevCount >= dailyStepTarget ? 0 : dailyStepTarget;
    }

    if (nextCount === 0 && !note) {
      if (log) await HabitLog.deleteOne({ _id: log._id });
    } else {
      const completed =
        habit.goalFrequency === 'daily' ? nextCount >= habit.targetCount : nextCount > 0;
      if (!log) {
        log = await HabitLog.create({
          userId: req.user._id,
          habitId: habit._id,
          dateKey,
          count: nextCount,
          completed,
          note: note?.trim() || '',
        });
      } else {
        log.count = nextCount;
        log.completed = completed;
        if (note !== undefined) log.note = note.trim();
        await log.save();
      }
    }

    // Grant small XP for forward progress
    if (nextCount > prevCount) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { xp: 15 } });
    } else if (nextCount < prevCount && prevCount > 0) {
      await User.findByIdAndUpdate(req.user._id, { $inc: { xp: -15 } });
    }

    const data = await getUserHabitsAndBadges(req.user._id, todayKey);
    return res.json(data);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to record check-in.', error: err.message });
  }
});

export default router;
