import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Brand } from './Brand.jsx';
import { Button } from '../ui/Button.jsx';

export function SiteLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  const close = () => setOpen(false);

  return (
    <div className="site">
      <header className="site-header">
        <div className="container site-header__inner">
          <Brand />
          <button
            type="button"
            className="icon-btn site-header__toggle"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <nav className={`site-nav ${open ? 'site-nav--open' : ''}`} aria-label="Main">
            <NavLink to="/awards" className="site-nav__link" onClick={close}>
              Awards
            </NavLink>
            {user && !isAdmin && (
              <NavLink to="/dashboard" className="site-nav__link" onClick={close}>
                My nominations
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className="site-nav__link" onClick={close}>
                Admin
              </NavLink>
            )}
            {user ? (
              <button type="button" className="site-nav__link site-nav__signout" onClick={signOut}>
                <LogOut size={16} /> Sign out
              </button>
            ) : (
              <>
                <NavLink to="/login" className="site-nav__link" onClick={close}>
                  Sign in
                </NavLink>
                <Button to="/register" size="sm" onClick={close}>
                  Create account
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <Brand light />
          <p>Organised by IdiaOne Events. Nominations close on 31 January 2027.</p>
        </div>
      </footer>
    </div>
  );
}
