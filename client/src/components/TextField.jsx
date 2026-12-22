import Field from './Field.jsx';

// `suggestions` (optional) is a list of texts offered while typing.
export default function TextField({ label, name, error, hint, required, className, suggestions, ...props }) {
  const listId = suggestions && `${name}-suggestions`;
  return (
    <Field {...{ label, name, error, hint, required, className }}>
      {(shared) => (
        <>
          <input {...shared} {...props} list={listId} className={`h-11 ${shared.className}`} />
          {suggestions && (
            <datalist id={listId}>{suggestions.map((text) => <option key={text} value={text} />)}</datalist>
          )}
        </>
      )}
    </Field>
  );
}
