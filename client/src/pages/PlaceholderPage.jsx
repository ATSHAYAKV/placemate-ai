import { Check } from 'lucide-react';
import Card from '../components/Card.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function PlaceholderPage({ module }) {
  usePageTitle(module.label);
  const Icon = module.icon;

  return (
    <>
      <PageHeader title={module.label} description={module.description} />
      <Card className="max-w-2xl">
        <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-semibold">Not built yet</h2>
        <p className="mt-1 text-muted">This module is planned for Phase {module.phase}. Here is what it will do:</p>
        <ul className="mt-5 space-y-3">
          {module.features.map((feature) => (
            <li key={feature} className="flex gap-3">
              <Check className="mt-1 size-4 shrink-0 text-brand-700" aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
