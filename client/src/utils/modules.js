import {
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  ClipboardList,
  CodeXml,
  GitBranch,
  ListChecks,
  TrendingUp,
} from 'lucide-react';

// Every module in the sidebar. The ones with a `phase` are not built yet and show a placeholder page.
export const modules = [
  {
    path: '/opportunities',
    label: 'Opportunities',
    icon: BriefcaseBusiness,
  },
  {
    path: '/applications',
    label: 'Applications',
    icon: ClipboardList,
  },
  {
    path: '/learning',
    label: 'Learning Library',
    icon: BookOpen,
  },
  {
    path: '/github',
    label: 'GitHub',
    icon: GitBranch,
    phase: 5,
    description: 'Bring your repositories and coding activity into view.',
    features: [
      'Connect your GitHub account, only if you want to',
      'See your public repositories and their languages',
      'Disconnect at any time',
    ],
  },
  {
    path: '/leetcode',
    label: 'LeetCode',
    icon: CodeXml,
    phase: 5,
    description: 'Keep a record of the problems you have solved.',
    features: [
      'Save your username and profile link',
      'Record easy, medium and hard counts',
      'Update your progress yourself whenever automatic data is unavailable',
    ],
  },
  {
    path: '/habits',
    label: 'Habit Tracker',
    icon: ListChecks,
    phase: 4,
    description: 'Build the small daily routines that add up.',
    features: [
      'Create daily or weekly habits',
      'Mark a habit complete in one click',
      'See your streaks and weekly completion',
    ],
  },
  {
    path: '/revision',
    label: 'Revision Planner',
    icon: CalendarClock,
  },
  {
    path: '/progress',
    label: 'My Progress',
    icon: TrendingUp,
    phase: 6,
    description: 'See how your consistent work adds up over time.',
    features: [
      'Earn XP for completed habits, revision and learning',
      'Set your own weekly goals',
      'Collect badges and review your activity history',
    ],
  },
];
