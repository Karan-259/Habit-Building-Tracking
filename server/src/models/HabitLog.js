import mongoose from 'mongoose';

const habitLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    habitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: true,
      index: true,
    },
    dateKey: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    count: {
      type: Number,
      default: 1,
      min: 0,
    },
    completed: {
      type: Boolean,
      default: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },
  },
  { timestamps: true }
);

habitLogSchema.index({ habitId: 1, dateKey: 1 }, { unique: true });
habitLogSchema.index({ userId: 1, dateKey: 1 });

export default mongoose.model('HabitLog', habitLogSchema);
