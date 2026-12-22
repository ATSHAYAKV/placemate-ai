import { LoaderCircle } from 'lucide-react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import Button from './Button.jsx';

// Pages for logged-in users only.
export function ProtectedRoute() {
  const { user, status, errorMessage, retry, logout } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <LoadingScreen />;

  if (status === 'error') {
    return (
      <main className="grid min-h-dvh place-items-center p-6">
        <div className="max-w-sm text-center" role="alert">
          <h1 className="text-xl font-bold">We could not load your account</h1>
          <p className="mt-2 text-muted">{errorMessage}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button onClick={retry}>Try again</Button>
            <Button variant="secondary" onClick={logout}>Log out</Button>
          </div>
        </div>
      </main>
    );
  }

  // Remember the page they wanted, so login can return them to it.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

// Login and registration, which logged-in users do not need.
export function GuestRoute() {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <LoadingScreen />;
  if (user) return <Navigate to={location.state?.from || '/dashboard'} replace />;
  return <Outlet />;
}

function LoadingScreen() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <LoaderCircle className="size-7 animate-spin text-brand-700" aria-hidden="true" />
      <span className="sr-only">Loading your account</span>
    </div>
  );
}
