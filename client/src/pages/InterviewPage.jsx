import HrAnswers from '../components/interview/HrAnswers.jsx';
import UpcomingInterviews from '../components/interview/UpcomingInterviews.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useNotice } from '../hooks/useNotice.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { fetchInterviewPrep } from '../services/interviewPrepService.js';

export default function InterviewPage() {
  usePageTitle('Interview Prep');
  const { notice, showSuccess } = useNotice();
  const { data, error, loading, reload } = useFetch(fetchInterviewPrep);

  return (
    <>
      <PageHeader title="Interview Prep" description="What is coming up, and what you want to say." />
      <Notice notice={notice} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading label="Loading your interview prep" />}
      {data && (
        <div aria-busy={loading} className="max-w-3xl space-y-5">
          <UpcomingInterviews interviews={data.upcoming} />
          <HrAnswers answers={data.answers} onChange={(text) => { showSuccess(text); reload(); }} />
        </div>
      )}
    </>
  );
}
