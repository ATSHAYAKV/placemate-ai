import { BookOpen, ExternalLink, Pencil, Plus, SearchX } from 'lucide-react';
import Button, { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FilterSelect, { filterSelectStyle } from '../components/FilterSelect.jsx';
import IconLink from '../components/IconLink.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import MarkDoneButton from '../components/MarkDoneButton.jsx';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import SearchBox from '../components/SearchBox.jsx';
import StatusSelect from '../components/StatusSelect.jsx';
import Tag from '../components/Tag.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useListParams } from '../hooks/useListParams.js';
import { useNotice } from '../hooks/useNotice.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { deleteResource, listResources, listTopics, updateResourceStatus } from '../services/resourceService.js';
import { formatDay, getToday } from '../utils/dates.js';
import { RESOURCE_STATUSES, RESOURCE_TYPES } from '../utils/options.js';

export default function ResourcesPage() {
  usePageTitle('Learning Library');
  const { params, setParam, clear, values } = useListParams();
  const { notice, showSuccess, showError } = useNotice();
  const { data, error, loading, reload } = useFetch(async () => {
    const [list, topics] = await Promise.all([listResources(values), listTopics()]);
    return { ...list, topics };
  }, params.toString());
  const isFiltered = Boolean(values.search || values.type || values.topic || values.status);

  function handleChange(text) {
    showSuccess(text);
    reload();
  }

  return (
    <>
      <PageHeader title="Learning Library" description="Videos, articles and docs you want to learn from.">
        <ButtonLink to="/learning/new"><Plus className="size-4" aria-hidden="true" />Add resource</ButtonLink>
      </PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <SearchBox label="Search title or topic" value={values.search || ''} onSearch={(text) => setParam('search', text)} />
        </div>
        <FilterSelect label="Type" all="All types" options={RESOURCE_TYPES} value={values.type} onChange={(value) => setParam('type', value)} />
        <FilterSelect label="Topic" all="All topics" options={withSelected(data?.topics, values.topic)} value={values.topic} onChange={(value) => setParam('topic', value)} />
        <FilterSelect label="Status" all="All statuses" options={RESOURCE_STATUSES} value={values.status} onChange={(value) => setParam('status', value)} />
        <select aria-label="Sort by" value={values.sort || ''} onChange={(event) => setParam('sort', event.target.value)} className={filterSelectStyle}>
          <option value="">Recently added</option>
          <option value="unfinished">Unfinished first</option>
          <option value="completed">Completed first</option>
        </select>
      </div>

      <Notice notice={notice} />
      {error && <LoadError error={error} onRetry={reload} />}
      {loading && !data && <Loading label="Loading resources" />}

      {data?.items.length === 0 && (
        <Card>
          {isFiltered ? (
            <>
              <EmptyState icon={SearchX} title="No matching resources">Try a different search or remove a filter.</EmptyState>
              <Button variant="secondary" onClick={clear} className="mt-5">Clear filters</Button>
            </>
          ) : (
            <>
              <EmptyState icon={BookOpen} title="Your library is empty">
                Save the link to a video, article or course, and come back to it when you are ready to learn.
              </EmptyState>
              <ButtonLink to="/learning/new" className="mt-5">Add your first resource</ButtonLink>
            </>
          )}
        </Card>
      )}

      {data?.items.length > 0 && (
        <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
          <p className="mb-3 text-sm text-muted">{data.total} {data.total === 1 ? 'resource' : 'resources'}</p>
          <ul className="grid gap-4 md:grid-cols-2">
            {data.items.map((item) => (
              <li key={item.id}><ResourceCard resource={item} onChange={handleChange} onError={showError} /></li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setParam('page', String(page))} />
        </div>
      )}
    </>
  );
}

// Keeps the chosen filter in the menu, even if its last item was just deleted.
function withSelected(options = [], selected) {
  return selected && !options.includes(selected) ? [selected, ...options] : options;
}

function ResourceCard({ resource, onChange, onError }) {
  const { id, title, url, type, topic, description, difficulty, status, createdAt, completedOn } = resource;
  const saveStatus = (newStatus) => updateResourceStatus(id, newStatus);

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold break-words">
            <a href={url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-700 hover:underline">
              {title}
              <ExternalLink className="ml-1.5 inline size-4 align-[-2px] text-muted" aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </h2>
          <p className="mt-0.5 truncate text-sm text-muted">{new URL(url).hostname.replace(/^www\./, '')}</p>
        </div>
        <div className="-mt-2.5 -mr-2.5 flex">
          <IconLink to={`/learning/${id}/edit`} icon={Pencil} label={`Edit ${title}`} title="Edit" />
          <DeleteButton iconLabel={`Delete ${title}`} title="Delete this resource?"
            description={`"${title}" is removed from your library. This cannot be undone.`}
            onDelete={async () => { await deleteResource(id); onChange('Resource deleted.'); }} />
        </div>
      </div>

      {description && <p className="mt-3 text-sm break-words whitespace-pre-wrap">{description}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {topic && <Tag tone="brand">{topic}</Tag>}
        <Tag>{type}</Tag>
        <Tag>{difficulty}</Tag>
      </div>
      <p className="mt-3 text-sm text-muted">
        Added {formatDay(getToday(new Date(createdAt)))}{completedOn && `, completed ${formatDay(completedOn)}`}
      </p>

      <div className="mt-auto flex flex-wrap gap-2.5 pt-4">
        <StatusSelect value={status} options={RESOURCE_STATUSES} label={`Status of ${title}`}
          save={saveStatus} onChange={() => onChange('Status updated.')} onError={onError} />
        {status !== 'Completed' && (
          <MarkDoneButton label={`Mark ${title} as completed`} save={() => saveStatus('Completed')}
            onChange={() => onChange(`"${title}" is completed.`)} onError={onError}>
            Mark completed
          </MarkDoneButton>
        )}
      </div>
    </Card>
  );
}
