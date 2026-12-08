import mongoose from 'mongoose';

const earnedBadgeSchema = new mongoose.Schema(
  {
    badgeId: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatarEmoji: {
      type: String,
      default: '🦊',
    },
    tagline: {
      type: String,
      default: 'Building better habits one day at a time',
      maxlength: 120,
    },
    xp: {
      type: Number,
      default: 0,
    },
    earnedBadges: {
      type: [earnedBadgeSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
