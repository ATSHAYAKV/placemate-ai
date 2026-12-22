import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// Waits until typing pauses before searching, so there is not one request per letter.
export default function SearchBox({ value, onSearch, label }) {
  const [text, setText] = useState(value);
  const lastSearch = useRef(value);
  const latestOnSearch = useRef(onSearch);

  useEffect(() => { latestOnSearch.current = onSearch; });

  // The search was changed from outside, for example by "Clear filters".
  useEffect(() => {
    if (value !== lastSearch.current) {
      lastSearch.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    const search = text.trim();
    if (search === lastSearch.current) return undefined;
    const timer = setTimeout(() => {
      lastSearch.current = search;
      latestOnSearch.current(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <div className="relative min-w-0">
      <Search className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted" aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-base placeholder:text-muted hover:border-muted/50 sm:text-sm"
      />
    </div>
  );
}
