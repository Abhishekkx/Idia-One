import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Spinner } from '../ui/Feedback.jsx';

export function RequireAuth({ role }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Spinner label="Checking your session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return <Outlet />;
}

export function GuestOnly() {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Spinner label="Checking your session" />;
  if (user) {
    const from = location.state?.from;
    const home = user.role === 'admin' ? '/admin' : '/dashboard';
    const target = from && (user.role === 'admin') === from.startsWith('/admin') ? from : home;
    return <Navigate to={target} replace />;
  }
  return <Outlet />;
}
