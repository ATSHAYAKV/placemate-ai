import { Bookmark } from 'lucide-react';
import { useState } from 'react';
import { readApiError } from '../services/api.js';
import { setBookmark } from '../services/opportunityService.js';

export default function BookmarkButton({ opportunity, onChange, onError }) {
  const [loading, setLoading] = useState(false);
  const { id, title, bookmarked } = opportunity;

  async function toggle() {
    setLoading(true);
    try {
      onChange(await setBookmark(id, !bookmarked));
    } catch (error) {
      onError(readApiError(error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" onClick={toggle} disabled={loading} aria-pressed={bookmarked}
      aria-label={`Bookmark ${title}`} title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
      className={`grid size-11 shrink-0 place-items-center rounded-xl hover:bg-canvas ${bookmarked ? 'text-brand-700' : 'text-muted'}`}>
      <Bookmark className="size-5" fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}
