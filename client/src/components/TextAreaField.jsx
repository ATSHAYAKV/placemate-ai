import Field from './Field.jsx';

export default function TextAreaField({ label, name, error, hint, required, className, rows = 4, ...props }) {
  return (
    <Field {...{ label, name, error, hint, required, className }}>
      {(shared) => <textarea {...shared} {...props} rows={rows} className={`py-2.5 ${shared.className}`} />}
    </Field>
  );
}
