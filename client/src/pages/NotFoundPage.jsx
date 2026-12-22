import { Link } from 'react-router';
import PageHeader from '../components/PageHeader.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <>
      <PageHeader title="Page not found" description="This address does not match any page." />
      <Link to="/dashboard" className="font-semibold text-brand-700 hover:underline">Go to the dashboard</Link>
    </>
  );
}
