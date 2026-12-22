import { CalendarDays } from 'lucide-react';
import { describeDay } from '../../utils/dates.js';
import Card from '../Card.jsx';
import { CardLink, ItemList } from '../DashboardParts.jsx';
import EmptyState from '../EmptyState.jsx';

export default function UpcomingInterviews({ interviews }) {
  return (
    <Card title="Upcoming interviews" action={<CardLink to="/applications">Applications</CardLink>}>
      {interviews.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No upcoming interviews">Add an interview date to an application to see it here.</EmptyState>
      ) : (
        <ItemList items={interviews.map(({ id, company, role, interviewDate, prepDone, prepTotal }) => ({
          key: id, to: `/applications/${id}`, title: role, subtitle: company,
          tag: <span className="text-ink">{interviewDate ? describeDay(interviewDate) : 'No date set'}</span>,
          note: prepTotal > 0 ? `${prepDone} of ${prepTotal} done` : 'No checklist yet',
        }))} />
      )}
    </Card>
  );
}
