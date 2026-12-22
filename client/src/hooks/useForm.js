import { useEffect, useState } from 'react';
import { readApiError } from '../services/api.js';

// Shared by every form in the app.
// `submit` sends the values; `validate` (optional) returns { fieldName: message }.
export function useForm({ initialValues, submit, validate }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);

  // After a failed attempt, move to the first field that needs attention.
  useEffect(() => {
    if (failedAttempts > 0) document.querySelector('form [aria-invalid="true"]')?.focus();
  }, [failedAttempts]);

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');

    const problems = validate?.(values) ?? {};
    setErrors(problems);
    if (Object.keys(problems).length > 0) {
      setFailedAttempts((count) => count + 1);
      return;
    }

    setLoading(true);
    try {
      await submit(values);
    } catch (error) {
      const details = readApiError(error);
      setErrors(details.fields);
      setMessage(details.message);
      setFailedAttempts((count) => count + 1);
    } finally {
      setLoading(false);
    }
  }

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
  });
  return { values, setValue, field, message, loading, handleSubmit };
}
