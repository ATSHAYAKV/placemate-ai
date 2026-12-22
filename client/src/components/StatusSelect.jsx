import { useState } from 'react';
import { readApiError } from '../services/api.js';

// Changes the status straight away, without opening the edit form.
// `save` receives the new status and returns the updated item.
export default function StatusSelect({ value, options, label, save, onChange, onError }) {
  const [loading, setLoading] = useState(false);

  async function handleChange(event) {
    setLoading(true);
    try {
      onChange(await save(event.target.value));
    } catch (error) {
      onError(readApiError(error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <select value={value} onChange={handleChange} disabled={loading}
      aria-label={label}
      className="h-11 rounded-xl border border-line bg-surface px-3 text-base hover:border-muted/50 disabled:opacity-70 sm:text-sm">
      {options.map((status) => <option key={status}>{status}</option>)}
    </select>
  );
}
