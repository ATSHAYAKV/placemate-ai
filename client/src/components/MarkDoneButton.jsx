import { Check } from 'lucide-react';
import { useState } from 'react';
import { readApiError } from '../services/api.js';
import Button from './Button.jsx';

// Finishes an item in one click. `label` includes the item's name for screen readers.
export default function MarkDoneButton({ children, label, save, onChange, onError }) {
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
      {!loading && <Check className="size-4" aria-hidden="true" />}
      {children}
    </Button>
  );
}
