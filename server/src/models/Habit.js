import mongoose from 'mongoose';

export const HABIT_STATUSES = ['Active', 'Archived'];

// All dates are 'YYYY-MM-DD' text in the user's own calendar.
const habitSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    dailyTarget: { type: Number, required: true }, // minutes
    status: { type: String, enum: HABIT_STATUSES, default: 'Active' },
    startedOn: { type: String, required: true },
    // When the habit was archived, so those days never count as missed.
    // `from` is included, `to` is not. `to` is empty while still archived.
    archivedPeriods: [{ _id: false, from: { type: String, required: true }, to: { type: String, default: null } }],
  },
  { timestamps: true }
);

habitSchema.index({ user: 1, createdAt: 1 });

export const Habit = mongoose.model('Habit', habitSchema);
