import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn'];
export const IN_PROGRESS_STATUSES = ['Applied', 'Assessment', 'Interview'];

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Optional, because people also apply to jobs they never saved.
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', default: null },
    // Kept here as well, so the application still makes sense if the opportunity is deleted.
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    appliedOn: { type: String, required: true }, // 'YYYY-MM-DD'
    status: { type: String, enum: STATUSES, default: 'Applied' },
    interviewDate: { type: String, default: null }, // 'YYYY-MM-DD'
    notes: { type: String, trim: true, default: '' },
    // The interview checklist for this application. Empty until the user starts one.
    prepItems: [{ text: { type: String, required: true, trim: true }, done: { type: Boolean, default: false } }],
    // One entry each time the status changes, oldest first.
    history: [
      {
        _id: false,
        status: { type: String, enum: STATUSES, required: true },
        changedAt: { type: Date, required: true },
      },
    ],
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, appliedOn: -1 });
// The database itself refuses a second application to the same opportunity.
// Applications without an opportunity are not limited.
applicationSchema.index(
  { user: 1, opportunity: 1 },
  { unique: true, partialFilterExpression: { opportunity: { $type: 'objectId' } } }
);

export const Application = mongoose.model('Application', applicationSchema);
