import mongoose from 'mongoose';

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const REVISION_STATUSES = ['Not Started', 'Learning', 'Revised'];

// "Upcoming" and "overdue" are not stored: they depend on today's date.
const revisionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    topic: { type: String, required: true, trim: true },
    subject: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    priority: { type: String, enum: PRIORITIES, required: true },
    revisionDate: { type: String, required: true }, // 'YYYY-MM-DD'
    status: { type: String, enum: REVISION_STATUSES, required: true },
    completedOn: { type: String, default: null }, // 'YYYY-MM-DD', only while Revised
  },
  { timestamps: true }
);

revisionSchema.index({ user: 1, revisionDate: 1 });

export const Revision = mongoose.model('Revision', revisionSchema);
