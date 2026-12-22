import { Link, useLocation } from 'react-router';
import Button from '../components/Button.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import TextField from '../components/TextField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

// The server checks everything else. Only it cannot see the confirmation field.
function validate({ password, confirmPassword }) {
  return password === confirmPassword ? {} : { confirmPassword: 'The passwords do not match.' };
}

export default function RegisterPage() {
  usePageTitle('Create account');
  const { register } = useAuth();
  const location = useLocation();
  const { field, message, loading, handleSubmit } = useForm({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    submit: ({ name, email, password }) => register({ name, email, password }),
    validate,
  });

  return (
    <>
      <h1 className="mt-10 text-2xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-1.5 text-muted">Set up your own placement workspace.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {message && <ErrorAlert>{message}</ErrorAlert>}
        <TextField label="Name" autoComplete="name" {...field('name')} />
        <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
        <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." {...field('password')} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" {...field('confirmPassword')} />
        <Button type="submit" loading={loading} className="w-full">Create account</Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-brand-700 hover:underline">Log in</Link>
      </p>
    </>
  );
}
