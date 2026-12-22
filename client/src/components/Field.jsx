// The label, message and styling shared by TextField, TextAreaField and SelectField.
export default function Field({ label, name, error, hint, required, className = '', children }) {
  const helpId = `${name}-help`;
  const help = error || hint;
  const border = error ? 'border-danger-700' : 'border-line hover:border-muted/50';

  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="text-muted"> (required)</span>}
      </label>
      {children({
        id: name,
        name,
        'aria-invalid': Boolean(error),
        'aria-describedby': help ? helpId : undefined,
        'aria-required': required || undefined,
        className: `w-full min-w-0 rounded-xl border bg-surface px-3.5 text-base sm:text-sm ${border}`,
      })}
      {help && (
        <p id={helpId} className={`mt-1.5 text-sm ${error ? 'text-danger-700' : 'text-muted'}`}>{help}</p>
      )}
    </div>
  );
}
