import {
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  ClipboardList,
  CodeXml,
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
    path: '/coding',
    label: 'Coding Progress',
    icon: CodeXml,
  },
  {
    path: '/habits',
    label: 'Habit Tracker',
    icon: ListChecks,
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
