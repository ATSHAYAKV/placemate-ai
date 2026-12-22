import { CodeXml } from 'lucide-react';
import { removeLeetcode, saveLeetcode } from '../../services/codingService.js';
import { formatDateTime } from '../../utils/dates.js';
import Button from '../Button.jsx';
import Card from '../Card.jsx';
import DeleteButton from '../DeleteButton.jsx';
import EmptyState from '../EmptyState.jsx';
import FormDialog from '../FormDialog.jsx';
import TextField from '../TextField.jsx';
import { ProfileLink, SolvedCounts } from './CodingParts.jsx';

export default function LeetcodeCard({ leetcode, onChange }) {
  if (!leetcode) {
    return (
      <Card title="LeetCode">
        <EmptyState icon={CodeXml} title="No LeetCode progress yet">Save your profile and the number of problems you have solved.</EmptyState>
        <div className="mt-5"><LeetcodeDialog onChange={onChange} /></div>
      </Card>
    );
  }

  return (
    <Card title="LeetCode" action={<ProfileLink href={leetcode.profileUrl} website="LeetCode" username={leetcode.username} />}>
      <SolvedCounts leetcode={leetcode} />
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <LeetcodeDialog leetcode={leetcode} onChange={onChange} />
        <DeleteButton iconLabel="Remove LeetCode progress" title="Remove your LeetCode progress?"
          description="Your username and counts are removed from PlaceMate. Your LeetCode account does not change."
          onDelete={async () => { await removeLeetcode(); onChange('LeetCode progress removed.'); }} />
      </div>
      <p className="mt-3 text-sm text-muted">Last updated {formatDateTime(leetcode.updatedAt)}</p>
      <p className="mt-1 text-sm text-muted">LeetCode has no official public API, so you enter these numbers yourself.</p>
    </Card>
  );
}

function LeetcodeDialog({ leetcode, onChange }) {
  return (
    <FormDialog
      title="LeetCode progress"
      description="Copy the solved counts from your LeetCode profile page. Never enter your password here."
      initialValues={{
        profile: leetcode?.profileUrl ?? '', easy: leetcode?.easy ?? '', medium: leetcode?.medium ?? '', hard: leetcode?.hard ?? '',
      }}
      submit={async (values) => {
        await saveLeetcode(values);
        onChange('LeetCode progress saved.');
      }}
      trigger={(open) => (
        <Button variant={leetcode ? 'secondary' : 'primary'} onClick={open} aria-label={leetcode && 'Update LeetCode progress'}>
          {leetcode ? 'Update' : 'Add LeetCode progress'}
        </Button>
      )}
    >
      {({ field }) => (
        <>
          <TextField label="Username or profile link" required autoCapitalize="none" spellCheck={false}
            hint="For example https://leetcode.com/u/your-name" {...field('profile')} />
          <div className="grid grid-cols-3 gap-3">
            <TextField label="Easy" required inputMode="numeric" {...field('easy')} />
            <TextField label="Medium" required inputMode="numeric" {...field('medium')} />
            <TextField label="Hard" required inputMode="numeric" {...field('hard')} />
          </div>
        </>
      )}
    </FormDialog>
  );
}
