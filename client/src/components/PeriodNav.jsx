import { ChevronLeft, ChevronRight } from 'lucide-react';

const arrowStyle =
  'grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface hover:bg-canvas disabled:opacity-40';

// Previous and next arrows around a day, week or month. `unit` completes the button names.
export default function PeriodNav({ unit, onPrevious, onNext, canGoNext, children }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label={`Previous ${unit}`} onClick={onPrevious} className={arrowStyle}>
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      {children}
      <button type="button" aria-label={`Next ${unit}`} onClick={onNext} disabled={!canGoNext} className={arrowStyle}>
        <ChevronRight className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
