import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/layout/SiteLayout.jsx';
import { AdminLayout } from './components/layout/AdminLayout.jsx';
import { GuestOnly, RequireAuth } from './components/layout/Guards.jsx';
import { Spinner } from './components/ui/Feedback.jsx';
import { Intro } from './components/Intro.jsx';
import HomePage from './pages/HomePage.jsx';
import AwardsPage from './pages/AwardsPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import NominatePage from './pages/NominatePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import CreditsPage from './pages/CreditsPage.jsx';

const AdminOverview = lazy(() => import('./pages/admin/AdminOverview.jsx'));
const AdminNominations = lazy(() => import('./pages/admin/AdminNominations.jsx'));
const AdminAwards = lazy(() => import('./pages/admin/AdminAwards.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Intro />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="awards" element={<AwardsPage />} />
          <Route path="credits" element={<CreditsPage />} />
          <Route element={<GuestOnly />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
          <Route element={<RequireAuth role="user" />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="nominate" element={<NominatePage />} />
            <Route path="nominate/:slug" element={<NominatePage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<RequireAuth role="admin" />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="nominations" element={<AdminNominations />} />
            <Route path="awards" element={<AdminAwards />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
