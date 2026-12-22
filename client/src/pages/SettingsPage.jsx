import { LogOut } from 'lucide-react';
import { useState } from 'react';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import Details from '../components/Details.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import PageHeader from '../components/PageHeader.jsx';
import TextAreaField from '../components/TextAreaField.jsx';
import TextField from '../components/TextField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { updateProfile } from '../services/profileService.js';
import { formatDate } from '../utils/dates.js';
import { joinList, splitList } from '../utils/options.js';

export default function SettingsPage() {
  usePageTitle('Settings');
  const { user, logout } = useAuth();

  return (
    <>
      <PageHeader title="Settings" description="Your profile and account." />
      <div className="max-w-3xl space-y-5">
        <ProfileForm />
        <Card title="Account">
          <Details rows={[['Email', user.email], ['Member since', formatDate(user.createdAt)]]} />
          <Button variant="secondary" onClick={logout} className="mt-5">
            <LogOut className="size-4" aria-hidden="true" />
            Log out
          </Button>
        </Card>
      </div>
    </>
  );
}

function ProfileForm() {
  const { user, updateUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const { profile } = user;

  const { field, message, loading, handleSubmit } = useForm({
    initialValues: {
      ...profile,
      name: user.name,
      graduationYear: profile.graduationYear ?? '',
      skills: joinList(profile.skills),
      preferredRoles: joinList(profile.preferredRoles),
    },
    submit: async (values) => {
      updateUser(await updateProfile({
        ...values,
        skills: splitList(values.skills),
        preferredRoles: splitList(values.preferredRoles),
      }));
      setSaved(true);
    },
  });

  return (
    <Card title="Profile">
      <form onSubmit={handleSubmit} onChange={() => setSaved(false)} noValidate className="space-y-5">
        {message && <ErrorAlert>{message}</ErrorAlert>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" required autoComplete="name" {...field('name')} />
          <TextField label="College" {...field('college')} />
          <TextField label="Degree" placeholder="B.Tech" {...field('degree')} />
          <TextField label="Department" placeholder="Computer Science" {...field('department')} />
          <TextField label="Graduation year" inputMode="numeric" maxLength={4} {...field('graduationYear')} />
          <TextField label="Resume link" type="url" placeholder="https://" hint="A Google Drive or website link" {...field('resumeUrl')} />
          <TextField label="Skills" hint="Separate with commas" {...field('skills')} />
          <TextField label="Preferred roles" hint="Separate with commas" {...field('preferredRoles')} />
          <TextAreaField label="About" rows={3} className="sm:col-span-2" {...field('bio')} />
        </div>
        <div className="flex items-center gap-4">
          <Button type="submit" loading={loading}>Save profile</Button>
          <p role="status" className="text-sm font-medium text-brand-700">{saved && 'Profile saved'}</p>
        </div>
      </form>
    </Card>
  );
}
