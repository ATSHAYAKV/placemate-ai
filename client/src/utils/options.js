// Keep these in step with the models in server/src/models.
export const JOB_TYPES = ['Full-time', 'Internship'];
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const RESOURCE_TYPES = ['YouTube video', 'Blog article', 'Documentation', 'Tutorial', 'Online course'];
export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
export const RESOURCE_STATUSES = ['Not Started', 'In Progress', 'Completed'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const REVISION_STATUSES = ['Not Started', 'Learning', 'Revised'];
// Suggestions only: any other category can be typed in.
export const HABIT_CATEGORIES = [
  'DSA & Problem Solving', 'Programming Languages', 'Core Subjects', 'Aptitude', 'Full Stack Development', 'Projects',
  'UI/UX Design', 'Communication & English', 'Other',
];
export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn'];

export const IN_PROGRESS_STATUSES = ['Applied', 'Assessment', 'Interview'];

// Added to an interview checklist in one click, then free to change.
export const SUGGESTED_PREP = [
  'Research the company', 'Read the job description again', 'Revise the core topics', 'Prepare your introduction',
  'Prepare questions to ask them',
];

export const HR_QUESTIONS = [
  'Tell me about yourself', 'Why do you want to join us?', 'What are your strengths?', 'What is a weakness you are working on?',
  'Tell me about a challenge you faced', 'Tell me about a time you worked in a team', 'Explain a project you are proud of',
  'Where do you see yourself in a few years?',
];

// Skills and roles are typed as one line: "Java, SQL" becomes ['Java', 'SQL'].
export const splitList = (text) => text.split(',').map((item) => item.trim()).filter(Boolean);
export const joinList = (items) => items.join(', ');
