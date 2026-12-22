import { BriefcaseBusiness, Plus, SearchX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import BookmarkButton from '../components/BookmarkButton.jsx';
import Button, { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import FilterSelect, { filterSelectStyle } from '../components/FilterSelect.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import SearchBox from '../components/SearchBox.jsx';
import Tag, { DeadlineTag } from '../components/Tag.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useListParams } from '../hooks/useListParams.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { listOpportunities } from '../services/opportunityService.js';
import { getToday } from '../utils/dates.js';
import { JOB_TYPES, WORK_MODES } from '../utils/options.js';

export default function OpportunitiesPage() {
  usePageTitle('Opportunities');
  const { params, setParam, clear, values } = useListParams();
  const [message, setMessage] = useState('');

  const { open, ...filters } = values;
  const query = { ...filters, ...(open && { openOn: getToday() }) };
  const { data, error, loading, reload } = useFetch(() => listOpportunities(query), params.toString());
  const isFiltered = Object.keys(values).some((name) => name !== 'page' && name !== 'sort');

  return (
    <>
      <PageHeader title="Opportunities" description="Jobs and internships you want to keep track of.">
        <ButtonLink to="/opportunities/new"><Plus className="size-4" aria-hidden="true" />Add opportunity</ButtonLink>
      </PageHeader>

      <div className="mb-5 space-y-3">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
          <div className="col-span-2 lg:col-span-1">
            <SearchBox label="Search company, title, location or skill" value={values.search || ''} onSearch={(text) => setParam('search', text)} />
          </div>
          <FilterSelect label="Job type" all="All job types" options={JOB_TYPES} value={values.jobType} onChange={(value) => setParam('jobType', value)} />
          <FilterSelect label="Work mode" all="All work modes" options={WORK_MODES} value={values.workMode} onChange={(value) => setParam('workMode', value)} />
          <select aria-label="Sort by" value={values.sort || ''} onChange={(event) => setParam('sort', event.target.value)} className={`col-span-2 lg:col-span-1 ${filterSelectStyle}`}>
            <option value="">Newest first</option>
            <option value="deadline">By deadline (dated only)</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1">
          <FilterCheckbox label="Bookmarked only" checked={values.bookmarked} onChange={(on) => setParam('bookmarked', on && 'true')} />
          <FilterCheckbox label="Hide closed" checked={open} onChange={(on) => setParam('open', on && 'true')} />
        </div>
      </div>

      {message && <div className="mb-5"><ErrorAlert>{message}</ErrorAlert></div>}
      {error && <LoadError error={error} onRetry={reload} />}
      {loading && !data && <Loading label="Loading opportunities" />}

      {data?.items.length === 0 && (
        <Card>
          {isFiltered || values.sort ? (
            <>
              <EmptyState icon={SearchX} title="No matching opportunities">Try a different search or remove a filter.</EmptyState>
              <Button variant="secondary" onClick={clear} className="mt-5">Clear filters</Button>
            </>
          ) : (
            <>
              <EmptyState icon={BriefcaseBusiness} title="No opportunities yet">
                Found a job or internship you like? Add it here so the details and deadline stay in one place.
              </EmptyState>
              <ButtonLink to="/opportunities/new" className="mt-5">Add your first opportunity</ButtonLink>
            </>
          )}
        </Card>
      )}

      {data?.items.length > 0 && (
        <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
          <p className="mb-3 text-sm text-muted">{data.total} {data.total === 1 ? 'opportunity' : 'opportunities'}</p>
          <ul className="grid gap-4 md:grid-cols-2">
            {data.items.map((item) => (
              <li key={item.id}>
                <OpportunityCard opportunity={item} onChange={() => { setMessage(''); reload(); }} onError={setMessage} />
              </li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setParam('page', String(page))} />
        </div>
      )}
    </>
  );
}

function OpportunityCard({ opportunity, onChange, onError }) {
  const { id, title, company, location, jobType, workMode, salary, deadline, applicationId } = opportunity;
  return (
    <Card className="h-full">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold break-words">
            <Link to={`/opportunities/${id}`} className="hover:text-brand-700 hover:underline">{title}</Link>
          </h2>
          <p className="mt-0.5 text-sm break-words text-muted">{[company, location].filter(Boolean).join(', ')}</p>
        </div>
        <div className="-mt-2 -mr-2"><BookmarkButton opportunity={opportunity} onChange={onChange} onError={onError} /></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {applicationId && <Tag tone="brand">Application tracked</Tag>}
        <DeadlineTag deadline={deadline} />
        <Tag>{jobType}</Tag>
        <Tag>{workMode}</Tag>
        {salary && <Tag>{salary}</Tag>}
      </div>
    </Card>
  );
}

function FilterCheckbox({ label, checked, onChange }) {
  return (
    <label className="flex min-h-10 items-center gap-2 text-sm font-medium">
      <input type="checkbox" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} className="size-4 accent-brand-700" />
      {label}
    </label>
  );
}
