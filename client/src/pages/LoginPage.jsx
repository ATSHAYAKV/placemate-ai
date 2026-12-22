import { Link, useLocation } from 'react-router';
import Button from '../components/Button.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';
import TextField from '../components/TextField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useForm } from '../hooks/useForm.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function LoginPage() {
  usePageTitle('Log in');
  const { login } = useAuth();
  const location = useLocation();
  const { field, message, loading, handleSubmit } = useForm({
    initialValues: { email: '', password: '' },
    submit: login,
  });

  return (
    <>
      <h1 className="mt-10 text-2xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-1.5 text-muted">Log in to pick up where you left off.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {message && <ErrorAlert>{message}</ErrorAlert>}
        <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
        <TextField label="Password" type="password" autoComplete="current-password" {...field('password')} />
        <Button type="submit" loading={loading} className="w-full">Log in</Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        New here?{' '}
        <Link to="/register" state={location.state} className="font-semibold text-brand-700 hover:underline">Create an account</Link>
      </p>
    </>
  );
}
