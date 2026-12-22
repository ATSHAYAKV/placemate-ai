import mongoose from 'mongoose';

// The user's own answer to an HR question, reused for every company.
const interviewAnswerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

// One answer per question. The collation makes "Why us?" and "why us?" the same question.
interviewAnswerSchema.index({ user: 1, question: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export const InterviewAnswer = mongoose.model('InterviewAnswer', interviewAnswerSchema);
