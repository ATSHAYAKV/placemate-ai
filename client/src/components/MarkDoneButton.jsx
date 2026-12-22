import { Check } from 'lucide-react';
import { useState } from 'react';
import { readApiError } from '../services/api.js';
import Button from './Button.jsx';

// Finishes an item in one click, or undoes that with another icon. `label` includes the item's name for screen readers.
export default function MarkDoneButton({ children, icon: Icon = Check, label, save, onChange, onError }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      onChange(await save());
    } catch (error) {
      onError(readApiError(error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="secondary" loading={loading} onClick={handleClick} aria-label={label}>
      {!loading && <Icon className="size-4" aria-hidden="true" />}
      {children}
    </Button>
  );
}
