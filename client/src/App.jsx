import { Navigate, Route, Routes } from 'react-router';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import ApplicationDetailPage from './pages/ApplicationDetailPage.jsx';
import ApplicationFormPage from './pages/ApplicationFormPage.jsx';
import ApplicationsPage from './pages/ApplicationsPage.jsx';
import CodingPage from './pages/CodingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HabitFormPage from './pages/HabitFormPage.jsx';
import HabitProgressPage from './pages/HabitProgressPage.jsx';
import HabitsPage from './pages/HabitsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ManageHabitsPage from './pages/ManageHabitsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import OpportunitiesPage from './pages/OpportunitiesPage.jsx';
import OpportunityDetailPage from './pages/OpportunityDetailPage.jsx';
import OpportunityFormPage from './pages/OpportunityFormPage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResourceFormPage from './pages/ResourceFormPage.jsx';
import ResourcesPage from './pages/ResourcesPage.jsx';
import RevisionFormPage from './pages/RevisionFormPage.jsx';
import RevisionsPage from './pages/RevisionsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { modules } from './utils/modules.js';

const plannedModules = modules.filter((module) => module.phase);

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/opportunities" element={<OpportunitiesPage />} />
          <Route path="/opportunities/new" element={<OpportunityFormPage key="new" />} />
          <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
          <Route path="/opportunities/:id/edit" element={<OpportunityFormPage key="edit" />} />

          <Route path="/applications" element={<ApplicationsPage />} />
          <Route path="/applications/new" element={<ApplicationFormPage key="new" />} />
          <Route path="/applications/:id" element={<ApplicationDetailPage />} />
          <Route path="/applications/:id/edit" element={<ApplicationFormPage key="edit" />} />

          <Route path="/learning" element={<ResourcesPage />} />
          <Route path="/learning/new" element={<ResourceFormPage key="new" />} />
          <Route path="/learning/:id/edit" element={<ResourceFormPage key="edit" />} />

          <Route path="/revision" element={<RevisionsPage />} />
          <Route path="/revision/new" element={<RevisionFormPage key="new" />} />
          <Route path="/revision/:id/edit" element={<RevisionFormPage key="edit" />} />

          <Route path="/coding" element={<CodingPage />} />

          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/habits/progress" element={<HabitProgressPage />} />
          <Route path="/habits/manage" element={<ManageHabitsPage />} />
          <Route path="/habits/new" element={<HabitFormPage key="new" />} />
          <Route path="/habits/:id/edit" element={<HabitFormPage key="edit" />} />

          {/* As each phase is built, replace its placeholder with a real page. */}
          {plannedModules.map((module) => (
            <Route key={module.path} path={module.path} element={<PlaceholderPage module={module} />} />
          ))}
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
