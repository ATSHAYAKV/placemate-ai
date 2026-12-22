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

// Skills and roles are typed as one line: "Java, SQL" becomes ['Java', 'SQL'].
export const splitList = (text) => text.split(',').map((item) => item.trim()).filter(Boolean);
export const joinList = (items) => items.join(', ');
