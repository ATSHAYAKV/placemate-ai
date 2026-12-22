// `value` is a percentage. The bar stops at 100, the number beside it does not have to.
export default function ProgressBar({ value, label }) {
  const width = Math.min(100, value);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={width}
      aria-valuetext={`${value}%`} className="h-2.5 overflow-hidden rounded-full bg-brand-100">
      <div className="h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${width}%` }} />
    </div>
  );
}
