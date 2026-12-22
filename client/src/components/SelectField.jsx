import Field from './Field.jsx';

// Pass the choices as `options` (a list of text) or as <option> children.
export default function SelectField({ label, name, error, hint, required, className, options = [], children, ...props }) {
  return (
    <Field {...{ label, name, error, hint, required, className }}>
      {(shared) => (
        <select {...shared} {...props} className={`h-11 ${shared.className}`}>
          {children}
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
      )}
    </Field>
  );
}
