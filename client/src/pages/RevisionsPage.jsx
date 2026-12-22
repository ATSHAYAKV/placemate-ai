import { CalendarClock, Pencil, Plus, SearchX } from 'lucide-react';
import Button, { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import CommonTopicsButton from '../components/interview/CommonTopicsButton.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FilterButton from '../components/FilterButton.jsx';
import FilterSelect, { filterSelectStyle } from '../components/FilterSelect.jsx';
import IconLink from '../components/IconLink.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import MarkDoneButton from '../components/MarkDoneButton.jsx';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import RescheduleButton from '../components/RescheduleButton.jsx';
import StatusSelect from '../components/StatusSelect.jsx';
import Tag from '../components/Tag.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useListParams } from '../hooks/useListParams.js';
import { useNotice } from '../hooks/useNotice.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { deleteRevision, listRevisions, listSubjects, updateRevisionStatus } from '../services/revisionService.js';
import { daysUntil, describeDayInline, formatDay } from '../utils/dates.js';
import { PRIORITIES, REVISION_STATUSES } from '../utils/options.js';

const views = [
  { value: '', name: 'all', label: 'All' },
  { value: 'overdue', name: 'overdue', label: 'Overdue' },
  { value: 'upcoming', name: 'upcoming', label: 'Upcoming' },
  { value: 'revised', name: 'revised', label: 'Revised' },
];

export default function RevisionsPage() {
  usePageTitle('Revision Planner');
  const { params, setParam, clear, values } = useListParams();
  const { notice, showSuccess, showError } = useNotice();
  const { data, error, loading, reload } = useFetch(async () => {
    const [list, subjects] = await Promise.all([listRevisions(values), listSubjects()]);
    return { ...list, subjects };
  }, params.toString());

  // Keep the chosen subject in the menu, even if its last topic was just deleted.
  const subjects = data?.subjects ?? [];
  const subjectOptions = values.subject && !subjects.includes(values.subject) ? [values.subject, ...subjects] : subjects;
  const isFiltered = Boolean(values.view || values.subject || values.priority || values.status);

  function handleChange(text) {
    showSuccess(text);
    reload();
  }

  return (
    <>
      <PageHeader title="Revision Planner" description="What to revise, and when.">
        <CommonTopicsButton onChange={handleChange} />
        <ButtonLink to="/revision/new"><Plus className="size-4" aria-hidden="true" />Add topic</ButtonLink>
      </PageHeader>

      <div className="mb-5 space-y-3">
        <div role="group" aria-label="View" className="flex flex-wrap gap-2">
          {views.map(({ value, name, label }) => (
            <FilterButton key={name} label={label} count={data?.viewCounts[name]}
              active={(values.view || '') === value} onClick={() => setParam('view', value)} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <FilterSelect label="Subject" all="All subjects" options={subjectOptions} value={values.subject} onChange={(value) => setParam('subject', value)} />
          <FilterSelect label="Priority" all="All priorities" options={PRIORITIES} value={values.priority} onChange={(value) => setParam('priority', value)} />
          <FilterSelect label="Status" all="All statuses" options={REVISION_STATUSES} value={values.status} onChange={(value) => setParam('status', value)} />
          <select aria-label="Sort by" value={values.sort || ''} onChange={(event) => setParam('sort', event.target.value)} className={filterSelectStyle}>
            <option value="">Earliest date first</option>
            <option value="latest">Latest date first</option>
          </select>
        </div>
      </div>

      <Notice notice={notice} />
      {error && <LoadError error={error} onRetry={reload} />}
      {loading && !data && <Loading label="Loading revision topics" />}

      {data?.items.length === 0 && (
        <Card>
          {isFiltered ? (
            <>
              <EmptyState icon={SearchX} title={values.view === 'overdue' ? 'Nothing overdue here' : 'No matching topics'}>
                There are no topics for this view and these filters.
              </EmptyState>
              <Button variant="secondary" onClick={clear} className="mt-5">Show all topics</Button>
            </>
          ) : (
            <>
              <EmptyState icon={CalendarClock} title="No revision topics yet">
                Learned something you want to remember? Add it with a date to go over it again.
              </EmptyState>
              <ButtonLink to="/revision/new" className="mt-5">Add your first topic</ButtonLink>
            </>
          )}
        </Card>
      )}

      {data?.items.length > 0 && (
        <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface shadow-card">
            {data.items.map((item) => (
              <li key={item.id}><RevisionRow revision={item} onChange={handleChange} onError={showError} /></li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setParam('page', String(page))} />
        </div>
      )}
    </>
  );
}

function RevisionRow({ revision, onChange, onError }) {
  const { id, topic, subject, description, priority, status } = revision;
  const isRevised = status === 'Revised';
  const saveStatus = (newStatus) => updateRevisionStatus(id, newStatus);

  return (
    <div className="p-4 sm:px-6 sm:py-5">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold break-words">{topic}</h2>
          {subject && <p className="mt-0.5 text-sm break-words text-muted">{subject}</p>}
        </div>
        <div className="-mt-2.5 -mr-2.5 flex">
          <IconLink to={`/revision/${id}/edit`} icon={Pencil} label={`Edit ${topic}`} title="Edit" />
          <DeleteButton iconLabel={`Delete ${topic}`} title="Delete this topic?"
            description={`"${topic}" is removed from your planner. This cannot be undone.`}
            onDelete={async () => { await deleteRevision(id); onChange('Topic deleted.'); }} />
        </div>
      </div>

      {description && <p className="mt-2 text-sm break-words whitespace-pre-wrap">{description}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        <RevisionDateTag revision={revision} />
        <Tag tone={priority === 'High' && !isRevised ? 'amber' : 'neutral'}>{priority} priority</Tag>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <StatusSelect value={status} options={REVISION_STATUSES} label={`Status of ${topic}`}
          save={saveStatus} onChange={() => onChange('Status updated.')} onError={onError} />
        {!isRevised && (
          <>
            <MarkDoneButton label={`Mark ${topic} as revised`} save={() => saveStatus('Revised')}
              onChange={() => onChange(`"${topic}" is revised.`)} onError={onError}>
              Mark revised
            </MarkDoneButton>
            <RescheduleButton revision={revision}
              onChange={(updated) => onChange(`"${topic}" moved to ${formatDay(updated.revisionDate)}.`)} />
          </>
        )}
      </div>
    </div>
  );
}

function RevisionDateTag({ revision }) {
  const { status, revisionDate, completedOn } = revision;
  if (status === 'Revised') return <Tag tone="brand">Revised on {formatDay(completedOn)}</Tag>;
  if (daysUntil(revisionDate) < 0) return <Tag tone="danger">Overdue since {formatDay(revisionDate)}</Tag>;
  return <Tag tone={daysUntil(revisionDate) === 0 ? 'amber' : 'neutral'}>Revise {describeDayInline(revisionDate)}</Tag>;
}
