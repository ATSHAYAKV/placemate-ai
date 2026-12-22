import mongoose from 'mongoose';

const text = { type: String, default: '' };

// Everything except the username is a copy of public data from the last successful sync.
const githubSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    publicRepos: { type: Number, default: 0 },
    repos: [{ _id: false, name: text, url: text, description: text, language: text, pushedAt: Date }],
    activity: [{ _id: false, text, repo: text, url: text, at: Date }],
    syncedAt: { type: Date, default: null }, // empty until the first successful sync
  },
  { _id: false }
);

// Typed in by the user: LeetCode has no official public API.
const leetcodeSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    easy: { type: Number, required: true },
    medium: { type: Number, required: true },
    hard: { type: Number, required: true },
    updatedAt: { type: Date, required: true },
  },
  { _id: false }
);

// One per user.
const codingProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  github: { type: githubSchema, default: null },
  leetcode: { type: leetcodeSchema, default: null },
});

export const CodingProfile = mongoose.model('CodingProfile', codingProfileSchema);
