import { BookOpen, CalendarCheck, CalendarClock } from 'lucide-react';
import { describeDay, formatDay } from '../utils/dates.js';
import Card from './Card.jsx';
import { CardLink, ItemList, Stat } from './DashboardParts.jsx';
import EmptyState from './EmptyState.jsx';
import Tag from './Tag.jsx';

// The dashboard cards for the Learning Library and the Revision Planner.
export default function LearningSummary({ learning, revision }) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <RevisionCard {...revision} />
      <LearningCard {...learning} />
    </div>
  );
}

function RevisionCard({ totals, upcoming, overdue }) {
  const toItem = (view, describe) => ({ id, topic, subject, revisionDate }) => ({
    key: id, to: `/revision?view=${view}`, title: topic, subtitle: subject, note: describe(revisionDate),
  });

  return (
    <Card title="Revision" action={<CardLink to="/revision">Revision Planner</CardLink>} className="lg:col-span-2">
      <dl className="mb-5 grid grid-cols-3 gap-4">
        <Stat label="Pending" value={totals.pending} />
        <Stat label="Upcoming" value={totals.upcoming} />
        <Stat label="Overdue" value={totals.overdue} />
      </dl>
      <div className="border-t border-line pt-5">
        {totals.pending === 0 ? (
          <EmptyState icon={CalendarClock} title="No revision planned">Add a topic with a date to see it here.</EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="min-w-0">
              <h3 className="mb-4 text-sm font-semibold text-danger-700">Overdue</h3>
              {overdue.length > 0
                ? <ItemList items={overdue.map(toItem('overdue', formatDay))} />
                : <p className="text-sm text-muted">Nothing overdue</p>}
            </div>
            <div className="min-w-0">
              <h3 className="mb-4 text-sm font-semibold">Upcoming</h3>
              {upcoming.length > 0
                ? <ItemList items={upcoming.map(toItem('upcoming', describeDay))} />
                : <p className="text-sm text-muted">Nothing coming up</p>}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

function LearningCard({ totals, recentlyCompleted }) {
  return (
    <Card title="Learning" action={<CardLink to="/learning">Learning Library</CardLink>}>
      <dl className="mb-5 grid grid-cols-3 gap-4">
        <Stat label="Resources" value={totals.resources} />
        <Stat label="In progress" value={totals.inProgress} />
        <Stat label="Completed" value={totals.completed} />
      </dl>
      <div className="border-t border-line pt-5">
        {recentlyCompleted.length === 0 ? (
          <EmptyState icon={totals.resources === 0 ? BookOpen : CalendarCheck} title="Nothing completed yet">
            Finished resources and revised topics appear here.
          </EmptyState>
        ) : (
          <>
            <h3 className="mb-4 text-sm font-semibold">Recently completed</h3>
            <ItemList items={recentlyCompleted.map(({ id, kind, title, topic, completedOn }) => ({
              key: `${kind}-${id}`,
              to: kind === 'resource' ? '/learning?status=Completed' : '/revision?view=revised',
              title,
              subtitle: topic,
              note: formatDay(completedOn),
              tag: <Tag tone="brand">{kind === 'resource' ? 'Completed' : 'Revised'}</Tag>,
            }))} />
          </>
        )}
      </div>
    </Card>
  );
}
