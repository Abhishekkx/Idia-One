import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Brand } from './Brand.jsx';
import { Button } from '../ui/Button.jsx';

export function SiteLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const signOut = async () => {
    close();
    await logout();
    navigate('/');
  };

  return (
    <div className="site">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap site-header__inner">
          <Brand />
          <button
            type="button"
            className="icon-btn site-header__toggle"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav id="site-nav" className={`site-nav ${open ? 'site-nav--open' : ''}`} aria-label="Main">
            <NavLink to="/awards" className="site-nav__link" onClick={close}>
              Award categories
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
              <button type="button" className="site-nav__link" onClick={signOut}>
                <LogOut size={16} aria-hidden="true" /> Sign out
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
      <main id="main" className="site-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="wrap site-footer__inner">
          <Brand light />
          <nav className="site-footer__nav" aria-label="Footer">
            <Link to="/awards">Award categories</Link>
            <Link to={user ? '/dashboard' : '/login'}>My nominations</Link>
            {!user && <Link to="/register">Create account</Link>}
          </nav>
          <div className="site-footer__legal">
            <span>© 2026 IdiaOne Events</span>
            <Link to="/credits">Photographs via Wikimedia Commons</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
