export const filterSelectStyle =
  'h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-base hover:border-muted/50 sm:text-sm';

// `all` is the text for "no filter", such as "All types".
export default function FilterSelect({ label, all, options, value = '', onChange }) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className={filterSelectStyle}>
      <option value="">{all}</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  );
}
