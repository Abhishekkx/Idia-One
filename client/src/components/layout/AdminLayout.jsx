import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Award, Gauge, Inbox, LogOut, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { initials } from '../../lib/format.js';
import { Brand } from './Brand.jsx';

const links = [
  { to: '/admin', label: 'Overview', icon: Gauge, end: true },
  { to: '/admin/nominations', label: 'Nominations', icon: Inbox },
  { to: '/admin/awards', label: 'Awards', icon: Award },
  { to: '/admin/users', label: 'Users', icon: Users },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="admin">
      <aside className="admin-sidebar">
        <Brand to="/admin" light />
        <nav className="admin-nav" aria-label="Admin">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="admin-nav__link">
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__footer">
          <div className="admin-user">
            <span className="avatar">{initials(user?.name)}</span>
            <span className="admin-user__name">{user?.name}</span>
          </div>
          <button type="button" className="admin-nav__link" onClick={signOut}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
