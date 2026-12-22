import { ExternalLink, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import BackLink from '../components/BackLink.jsx';
import BookmarkButton from '../components/BookmarkButton.jsx';
import { ButtonLink, ExternalButton } from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import Details from '../components/Details.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Tag, { DeadlineTag } from '../components/Tag.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { deleteOpportunity, fetchOpportunity } from '../services/opportunityService.js';

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const { data: opportunity, error, reload, setData } = useFetch(() => fetchOpportunity(id), id);
  usePageTitle(opportunity?.title || 'Opportunity');

  async function handleDelete() {
    await deleteOpportunity(id);
    navigate('/opportunities', { replace: true });
  }

  const back = <BackLink to="/opportunities">Opportunities</BackLink>;
  if (error) return <>{back}<LoadError error={error} onRetry={reload} /></>;
  if (!opportunity) return <Loading label="Loading opportunity" />;

  return (
    <>
      {back}
      <PageHeader title={opportunity.title} description={opportunity.company}>
        <BookmarkButton opportunity={opportunity} onChange={(updated) => { setMessage(''); setData(updated); }} onError={setMessage} />
        <ButtonLink variant="secondary" to={`/opportunities/${id}/edit`}><Pencil className="size-4" aria-hidden="true" />Edit</ButtonLink>
        <DeleteButton title="Delete this opportunity?" onDelete={handleDelete}
          description="This cannot be undone. If you are tracking an application for it, the application is kept." />
      </PageHeader>

      {message && <div className="mb-5"><ErrorAlert>{message}</ErrorAlert></div>}

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <LongText title="Description" text={opportunity.description} />
          <LongText title="Eligibility" text={opportunity.eligibility} />
          <Card title="Required skills">
            {opportunity.requiredSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {opportunity.requiredSkills.map((skill) => <Tag key={skill} tone="brand">{skill}</Tag>)}
              </div>
            ) : <p className="text-sm text-muted">Not added</p>}
          </Card>
        </div>

        <Card title="At a glance" className="min-w-0 max-lg:row-start-1">
          <DeadlineTag deadline={opportunity.deadline} />
          <div className="mt-2">
            <Details rows={[
              ['Job type', opportunity.jobType],
              ['Work mode', opportunity.workMode],
              ['Location', opportunity.location],
              ['Salary', opportunity.salary],
            ]} />
          </div>
          <div className="mt-4 grid gap-2.5">
            {opportunity.applicationId ? (
              <ButtonLink to={`/applications/${opportunity.applicationId}`}>View application</ButtonLink>
            ) : (
              <ButtonLink to={`/applications/new?opportunity=${id}`}>Track application</ButtonLink>
            )}
            {opportunity.applicationUrl && (
              <ExternalButton variant="secondary" href={opportunity.applicationUrl}>
                Open application page<ExternalLink className="size-4" aria-hidden="true" />
              </ExternalButton>
            )}
            {opportunity.sourceUrl && (
              <ExternalButton variant="secondary" href={opportunity.sourceUrl}>
                Open original post<ExternalLink className="size-4" aria-hidden="true" />
              </ExternalButton>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}

function LongText({ title, text }) {
  return (
    <Card title={title}>
      <p className={`text-sm leading-relaxed break-words whitespace-pre-wrap ${text ? '' : 'text-muted'}`}>{text || 'Not added'}</p>
    </Card>
  );
}
