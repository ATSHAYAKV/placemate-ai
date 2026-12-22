import GithubCard from '../components/coding/GithubCard.jsx';
import LeetcodeCard from '../components/coding/LeetcodeCard.jsx';
import { LoadError, Loading } from '../components/LoadState.jsx';
import Notice from '../components/Notice.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useNotice } from '../hooks/useNotice.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { fetchCodingProgress } from '../services/codingService.js';

export default function CodingPage() {
  usePageTitle('Coding Progress');
  const { notice, showSuccess, showError } = useNotice();
  const { data, error, loading, reload } = useFetch(fetchCodingProgress);

  function handleChange(text) {
    showSuccess(text);
    reload();
  }

  return (
    <>
      <PageHeader title="Coding Progress" description="Your GitHub and LeetCode progress, visible only to you." />
      <Notice notice={notice} />
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <Loading label="Loading your coding progress" />}
      {data && (
        <div aria-busy={loading} className="grid items-start gap-5 lg:grid-cols-2">
          <GithubCard github={data.github} onChange={handleChange} onError={showError} />
          <LeetcodeCard leetcode={data.leetcode} onChange={handleChange} />
        </div>
      )}
    </>
  );
}
