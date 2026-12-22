import { ClipboardList, Plus, SearchX } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import Button, { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import FilterButton from '../components/FilterButton.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import SearchBox from '../components/SearchBox.jsx';
import StatusSelect from '../components/StatusSelect.jsx';
import { StatusTag } from '../components/Tag.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useListParams } from '../hooks/useListParams.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { listApplications, updateStatus } from '../services/applicationService.js';
import { formatDay } from '../utils/dates.js';
import { STATUSES } from '../utils/options.js';

export default function ApplicationsPage() {
  usePageTitle('Applications');
  const { params, setParam, clear, values } = useListParams();
  const [message, setMessage] = useState('');
  const { data, error, loading, reload } = useFetch(() => listApplications(values), params.toString());
  const isFiltered = Boolean(values.search || values.status);
  const counts = data?.statusCounts;

  return (
    <>
      <PageHeader title="Applications" description="Where each of your applications stands.">
        <ButtonLink to="/applications/new"><Plus className="size-4" aria-hidden="true" />Add application</ButtonLink>
      </PageHeader>

      <div className="mb-5 space-y-3">
        <div className="max-w-md">
          <SearchBox label="Search company or role" value={values.search || ''} onSearch={(text) => setParam('search', text)} />
        </div>
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          <FilterButton label="All" count={counts && Object.values(counts).reduce((sum, count) => sum + count, 0)}
            active={!values.status} onClick={() => setParam('status', '')} />
          {STATUSES.map((status) => (
            <FilterButton key={status} label={status} count={counts?.[status]}
              active={values.status === status} onClick={() => setParam('status', status)} />
          ))}
        </div>
      </div>

      {message && <div className="mb-5"><ErrorAlert>{message}</ErrorAlert></div>}
      {error && <LoadError error={error} onRetry={reload} />}
      {loading && !data && <Loading label="Loading applications" />}

      {data?.items.length === 0 && (
        <Card>
          {isFiltered ? (
            <>
              <EmptyState icon={SearchX} title="No matching applications">Try a different search or status.</EmptyState>
              <Button variant="secondary" onClick={clear} className="mt-5">Clear filters</Button>
            </>
          ) : (
            <>
              <EmptyState icon={ClipboardList} title="No applications yet">
                Applied somewhere? Track it here, or open a saved opportunity and choose Track application.
              </EmptyState>
              <ButtonLink to="/applications/new" className="mt-5">Add your first application</ButtonLink>
            </>
          )}
        </Card>
      )}

      {data?.items.length > 0 && (
        <div aria-busy={loading} className={loading ? 'opacity-60' : ''}>
          <ul className="divide-y divide-line rounded-2xl border border-line bg-surface shadow-card">
            {data.items.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/applications/${item.id}`} className="min-w-0 font-semibold break-words hover:text-brand-700 hover:underline">{item.role}</Link>
                    <StatusTag status={item.status} />
                  </div>
                  <p className="mt-0.5 text-sm break-words text-muted">{item.company}</p>
                  <p className="mt-1 text-sm text-muted">
                    Applied {formatDay(item.appliedOn)}
                    {item.interviewDate && `, interview ${formatDay(item.interviewDate)}`}
                  </p>
                </div>
                <StatusSelect value={item.status} options={STATUSES} label={`Status of ${item.role} at ${item.company}`}
                  save={(status) => updateStatus(item.id, status)} onChange={() => { setMessage(''); reload(); }} onError={setMessage} />
              </li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={(page) => setParam('page', String(page))} />
        </div>
      )}
    </>
  );
}
