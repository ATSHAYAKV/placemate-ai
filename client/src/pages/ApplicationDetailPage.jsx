import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import BackLink from '../components/BackLink.jsx';
import { ButtonLink } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import Details from '../components/Details.jsx';
import PrepCard from '../components/interview/PrepCard.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusSelect from '../components/StatusSelect.jsx';
import { StatusTag } from '../components/Tag.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { deleteApplication, fetchApplication, updateStatus } from '../services/applicationService.js';
import { formatDate, formatDay } from '../utils/dates.js';
import { IN_PROGRESS_STATUSES, STATUSES } from '../utils/options.js';

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const { data: application, error, reload, setData } = useFetch(() => fetchApplication(id), id);
  usePageTitle(application ? `${application.role} at ${application.company}` : 'Application');

  async function handleDelete() {
    await deleteApplication(id);
    navigate('/applications', { replace: true });
  }

  const back = <BackLink to="/applications">Applications</BackLink>;
  if (error) return <>{back}<LoadError error={error} onRetry={reload} /></>;
  if (!application) return <Loading label="Loading application" />;

  const { opportunity } = application;
  const showPrep = IN_PROGRESS_STATUSES.includes(application.status) || application.prepItems.length > 0;
  return (
    <>
      {back}
      <PageHeader title={application.role} description={application.company}>
        <StatusSelect value={application.status} options={STATUSES} label={`Status of ${application.role} at ${application.company}`}
                  save={(status) => updateStatus(application.id, status)} onChange={(updated) => { setMessage(''); setData(updated); }} onError={setMessage} />
        <ButtonLink variant="secondary" to={`/applications/${id}/edit`}><Pencil className="size-4" aria-hidden="true" />Edit</ButtonLink>
        <DeleteButton title="Delete this application?" description="Its notes and history are deleted too. This cannot be undone." onDelete={handleDelete} />
      </PageHeader>

      {message && <div className="mb-5"><ErrorAlert>{message}</ErrorAlert></div>}

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <Card title="Details">
            <Details rows={[
              ['Applied on', formatDay(application.appliedOn)],
              ['Interview', application.interviewDate && formatDay(application.interviewDate)],
              ['Opportunity', opportunity && (
                <Link to={`/opportunities/${opportunity.id}`} className="text-brand-700 hover:underline">
                  {opportunity.title}, {opportunity.company}
                </Link>
              )],
            ]} />
          </Card>
          {showPrep && <PrepCard application={application} onChange={setData} />}
          <Card title="Notes">
            <p className={`text-sm leading-relaxed break-words whitespace-pre-wrap ${application.notes ? '' : 'text-muted'}`}>
              {application.notes || 'Not added'}
            </p>
          </Card>
        </div>
        <Card title="History">
          <ol className="space-y-4">
            {application.history.toReversed().map((entry) => (
              <li key={entry.changedAt} className="flex items-center justify-between gap-3">
                <StatusTag status={entry.status} />
                <span className="text-sm text-muted">{formatDate(entry.changedAt)}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  );
}
