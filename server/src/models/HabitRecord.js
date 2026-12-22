import mongoose from 'mongoose';

// What the user did for one habit on one calendar date.
const habitRecordSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    habit: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
    date: { type: String, required: true }, // 'YYYY-MM-DD'
    completed: { type: Boolean, required: true },
    minutes: { type: Number, required: true },
    note: { type: String, trim: true, default: '' },

    // A copy of the habit as it was on that day, so editing or deleting
    // the habit later does not rewrite history.
    habitName: { type: String, required: true },
    category: { type: String, required: true },
    dailyTarget: { type: Number, required: true },
  },
  { timestamps: true }
);

// The database itself allows only one record per habit per date.
habitRecordSchema.index({ user: 1, habit: 1, date: 1 }, { unique: true });
habitRecordSchema.index({ user: 1, date: 1 });

export const HabitRecord = mongoose.model('HabitRecord', habitRecordSchema);
