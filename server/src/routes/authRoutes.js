import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Habit from '../models/Habit.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { CATALOG_TEMPLATES } from '../utils/catalogTemplates.js';
import { DEMO_EMAIL, ensureDemoUserSeeded } from '../utils/seedDemo.js';
import { getUserHabitsAndBadges } from '../utils/userStats.js';

const router = Router();

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatarEmoji: user.avatarEmoji,
    tagline: user.tagline,
    xp: user.xp || 0,
    earnedBadges: user.earnedBadges || [],
    createdAt: user.createdAt,
  };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, avatarEmoji, tagline, starterTemplateIds } = req.body || {};

    if (!name || !name.trim() || name.trim().length < 2) {
      return res.status(400).json({ message: 'Please enter your name (at least 2 characters).' });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      avatarEmoji: avatarEmoji || '🦊',
      tagline: tagline?.trim() || 'Building joyful daily habits',
      xp: 25,
    });

    if (Array.isArray(starterTemplateIds) && starterTemplateIds.length > 0) {
      const selected = CATALOG_TEMPLATES.filter((t) => starterTemplateIds.includes(t.id));
      if (selected.length > 0) {
        await Habit.insertMany(
          selected.map((t) => ({
            userId: user._id,
            title: t.title,
            description: t.description,
            category: t.category,
            icon: t.icon,
            color: t.color,
            goalFrequency: t.goalFrequency,
            targetCount: t.targetCount,
            unit: t.unit,
          }))
        );
        await getUserHabitsAndBadges(user._id);
      }
    }

    const freshUser = await User.findById(user._id).lean();
    const token = signToken(user._id);
    return res.status(201).json({
      token,
      user: serializeUser(freshUser),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    return res.json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed.', error: err.message });
  }
});

router.post('/demo', async (req, res) => {
  try {
    await ensureDemoUserSeeded();
    const demoUser = await User.findOne({ email: DEMO_EMAIL }).lean();
    const token = signToken(demoUser._id);
    return res.json({
      token,
      user: serializeUser(demoUser),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Demo login failed.', error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ user: serializeUser(req.user) });
});

router.patch('/me', requireAuth, async (req, res) => {
  try {
    const { name, avatarEmoji, tagline } = req.body || {};
    const updates = {};
    if (name && name.trim().length >= 2) updates.name = name.trim();
    if (avatarEmoji) updates.avatarEmoji = avatarEmoji;
    if (typeof tagline === 'string') updates.tagline = tagline.trim().slice(0, 120);

    const updated = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).lean();
    return res.json({ user: serializeUser(updated) });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update profile.', error: err.message });
  }
});

export default router;
