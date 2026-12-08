import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Habit title is required'],
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 240,
    },
    category: {
      type: String,
      enum: ['Study', 'Fitness', 'Mindfulness', 'Health', 'Coding', 'Creativity'],
      default: 'Study',
    },
    icon: {
      type: String,
      default: '✨',
    },
    color: {
      type: String,
      enum: ['coral', 'mango', 'mint', 'violet', 'cyan', 'pink'],
      default: 'violet',
    },
    goalFrequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'daily',
    },
    targetCount: {
      type: Number,
      default: 1,
      min: 1,
      max: 100,
    },
    unit: {
      type: String,
      trim: true,
      default: 'times',
      maxlength: 24,
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Habit', habitSchema);
