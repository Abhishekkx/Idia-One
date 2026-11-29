import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useScrollEffects } from '../../hooks/useScrollEffects.js';
import { Brand } from './Brand.jsx';
import { Button } from '../ui/Button.jsx';

export function SiteLayout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const isHome = pathname === '/';

  useScrollEffects(pathname);

  const close = () => setOpen(false);

  const signOut = async () => {
    close();
    await logout();
    navigate('/');
  };

  return (
    <div className={`site ${isHome ? 'site--home' : ''}`}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="page-progress" aria-hidden="true" />
      <header className={`site-header ${open ? 'is-open' : ''}`}>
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
              Categories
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
                <Button to="/register" size="sm" variant="gold" onClick={close}>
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
        <div className="wrap">
          <div className="site-footer__top">
            <div className="site-footer__brand">
              <Brand light />
              <p>
                The OCAI Awards 2026 are organised by IdiaOne Events to recognise people across India who build, lead,
                create and compete.
              </p>
            </div>
            <nav className="site-footer__col" aria-label="Awards">
              <h2>Awards</h2>
              <Link to="/awards">All categories</Link>
              <Link to="/awards?track=Young+Achievers">Young Achievers</Link>
              <Link to="/awards?track=Social+Impact">Social Impact</Link>
            </nav>
            <nav className="site-footer__col" aria-label="Account">
              <h2>Your account</h2>
              <Link to={user ? '/dashboard' : '/login'}>My nominations</Link>
              {!user && <Link to="/register">Create account</Link>}
              {!user && <Link to="/login">Sign in</Link>}
            </nav>
            <div className="site-footer__col">
              <h2>Key date</h2>
              <p>Nominations close 31 January 2027, midnight IST.</p>
            </div>
          </div>
          <div className="site-footer__legal">
            <span>© 2026 IdiaOne Events</span>
            <Link to="/credits">Photographs via Wikimedia Commons</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
