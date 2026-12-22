import {
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  ClipboardList,
  CodeXml,
  ListChecks,
  MessagesSquare,
} from 'lucide-react';

// Every module in the sidebar.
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
    path: '/interview',
    label: 'Interview Prep',
    icon: MessagesSquare,
  },
];
