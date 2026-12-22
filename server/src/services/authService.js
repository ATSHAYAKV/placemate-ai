import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const SALT_ROUNDS = 12;

export async function registerUser({ name, email, password }) {
  const emailTaken = () => new ApiError(409, 'An account with this email already exists.', {
    email: 'This email is already registered.',
  });

  if (await User.exists({ email })) throw emailTaken();

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    return await User.create({ name, email, passwordHash });
  } catch (error) {
    // Two sign-ups at the same moment: the unique index stops the second one.
    if (error.code === 11000) throw emailTaken();
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));

  // The same message for both cases, so it does not reveal which emails exist.
  if (!passwordMatches) throw new ApiError(401, 'Incorrect email or password.');
  return user;
}

// The only user fields that are ever sent to the browser.
export function toPublicUser(user) {
  const { college, degree, department, graduationYear, skills, preferredRoles, resumeUrl, bio } = user.profile;
  const { xp, level, currentStreak, longestStreak } = user.gamification;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    profile: { college, degree, department, graduationYear, skills, preferredRoles, resumeUrl, bio },
    gamification: { xp, level, currentStreak, longestStreak },
    createdAt: user.createdAt,
  };
}
