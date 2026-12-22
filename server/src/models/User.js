import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },

    // select: false keeps the hash out of every query unless it is asked for by name.
    passwordHash: { type: String, required: true, select: false },

    profile: {
      college: { type: String, trim: true, default: '', maxlength: 120 },
      degree: { type: String, trim: true, default: '', maxlength: 120 },
      department: { type: String, trim: true, default: '', maxlength: 120 },
      graduationYear: { type: Number, default: null },
      skills: { type: [String], default: [] },
      preferredRoles: { type: [String], default: [] },
      resumeUrl: { type: String, trim: true, default: '', maxlength: 2000 },
      bio: { type: String, trim: true, default: '', maxlength: 500 },
    },

    // Daily study-time goals. A new entry is added when the goal changes, so
    // earlier days are still compared with the goal they had. Empty minutes: no goal.
    studyGoals: [{ _id: false, from: { type: String, required: true }, minutes: { type: Number, default: null } }],

    // Everyone starts from zero. Phase 6 adds the rules that change these values.
    gamification: {
      xp: { type: Number, default: 0, min: 0 },
      level: { type: Number, default: 1, min: 1 },
      currentStreak: { type: Number, default: 0, min: 0 },
      longestStreak: { type: Number, default: 0, min: 0 },
      lastActivityDate: { type: Date, default: null },
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

export const User = mongoose.model('User', userSchema);
