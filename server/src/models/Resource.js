import mongoose from 'mongoose';

export const RESOURCE_TYPES = ['YouTube video', 'Blog article', 'Documentation', 'Tutorial', 'Online course'];
export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
export const RESOURCE_STATUSES = ['Not Started', 'In Progress', 'Completed'];

// A link to something worth learning from. Only the link is stored, never the content.
const resourceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    type: { type: String, enum: RESOURCE_TYPES, required: true },
    topic: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    difficulty: { type: String, enum: DIFFICULTIES, required: true },
    status: { type: String, enum: RESOURCE_STATUSES, required: true },
    completedOn: { type: String, default: null }, // 'YYYY-MM-DD', only while Completed
  },
  { timestamps: true } // createdAt is the "date added"
);

resourceSchema.index({ user: 1, createdAt: -1 });

export const Resource = mongoose.model('Resource', resourceSchema);
