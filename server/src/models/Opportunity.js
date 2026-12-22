import mongoose from 'mongoose';

export const JOB_TYPES = ['Full-time', 'Internship'];
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];

const text = { type: String, trim: true, default: '' };

const opportunitySchema = new mongoose.Schema(
  {
    // The owner. Every query filters by this, so users only see their own entries.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: text,
    jobType: { type: String, enum: JOB_TYPES, required: true },
    location: text,
    workMode: { type: String, enum: WORK_MODES, required: true },
    salary: text,
    eligibility: text,
    requiredSkills: { type: [String], default: [] },
    deadline: { type: String, default: null }, // 'YYYY-MM-DD'
    applicationUrl: text, // where to apply
    sourceUrl: text, // where the job was found
    bookmarked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

opportunitySchema.index({ user: 1, createdAt: -1 });
opportunitySchema.index({ user: 1, deadline: 1 });

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
