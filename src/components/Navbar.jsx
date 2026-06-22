import { useState, useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

/**
 * Navbar — sticky top navigation bar with responsive mobile drawer.
 */
export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const profileRef = useRef(null);
  const drawerRef = useRef(null);
  const hamburgerRef = useRef(null);

  /* ---- close profile dropdown on outside click ---- */
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* ---- body scroll lock for drawer ---- */
  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  /* ---- ESC to close drawer ---- */
  useEffect(() => {
    function handleEsc(e) {
      if (e.key === 'Escape') {
        if (drawerOpen) {
          setDrawerOpen(false);
          hamburgerRef.current?.focus();
        }
        if (profileOpen) {
          setProfileOpen(false);
        }
      }
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [drawerOpen, profileOpen]);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    hamburgerRef.current?.focus();
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    setProfileOpen(false);
    setDrawerOpen(false);
    navigate('/login');
  }, [logout, navigate]);

  /**
   * Checks if a given path matches the current location.
   * @param {string} path
   * @returns {boolean}
   */
  function isActive(path) {
    return location.pathname === path;
  }

  const linkBase = 'transition-colors duration-150';
  const activeClass = `${linkBase} text-primary-500 font-medium`;
  const inactiveClass = `${linkBase} text-slate-600 hover:text-primary-500`;

  /* ---- nav links config ---- */
  const navLinks = [
    { to: '/recipes', label: 'Browse Recipes', show: true },
    { to: '/recipes/new', label: 'Add Recipe', show: isAuthenticated },
    { to: '/profile?tab=favorites', label: 'Favorites', show: isAuthenticated },
    { to: '/admin', label: 'Moderation', show: isAdmin },
  ];

  return (
    <nav className="sticky top-0 z-30 bg-white shadow-nav">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* ---- Logo ---- */}
        <Link to="/recipes" className="flex items-center gap-2 text-xl font-bold text-primary-500 no-underline">
          {/* Chef hat SVG icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6z" />
            <line x1="6" y1="17" x2="18" y2="17" />
          </svg>
          FlavorVault
        </Link>

        {/* ---- Desktop nav links ---- */}
        <div className="hidden lg:flex items-center gap-6">
          {navLinks
            .filter((link) => link.show)
            .map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={isActive(link.to.split('?')[0]) ? activeClass : inactiveClass}
                aria-current={isActive(link.to.split('?')[0]) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
        </div>

        {/* ---- Desktop right section ---- */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-1.5 text-slate-700 hover:text-primary-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-lg px-2 py-1"
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                <span className="text-sm font-medium">{user?.display_name || 'User'}</span>
                {/* Chevron SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-4 w-4 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-100 py-1 z-40">
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-500 transition-colors no-underline"
                    onClick={() => setProfileOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-500 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-slate-600 hover:text-primary-500 transition-colors no-underline"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors no-underline focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* ---- Mobile hamburger ---- */}
        <button
          ref={hamburgerRef}
          type="button"
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-primary-500 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={drawerOpen}
        >
          {/* Hamburger icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      {/* ---- Mobile drawer overlay ---- */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50"
          onClick={closeDrawer}
          aria-hidden="true"
        />
      )}

      {/* ---- Mobile drawer ---- */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className={`fixed top-0 right-0 z-50 h-full w-72 bg-white shadow-lg transform transition-transform duration-300 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-100">
          <span id="drawer-title" className="text-lg font-bold text-primary-500">
            Menu
          </span>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-slate-600 hover:text-primary-500 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Close navigation menu"
          >
            {/* X icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="flex flex-col px-4 py-4 gap-1">
          {navLinks
            .filter((link) => link.show)
            .map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-3 py-2.5 rounded-lg text-sm no-underline ${
                  isActive(link.to.split('?')[0])
                    ? 'bg-primary-50 text-primary-500 font-medium'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-primary-500'
                } transition-colors`}
                aria-current={isActive(link.to.split('?')[0]) ? 'page' : undefined}
                onClick={closeDrawer}
              >
                {link.label}
              </Link>
            ))}

          <hr className="my-2 border-slate-100" />

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="block px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-500 transition-colors no-underline"
                onClick={closeDrawer}
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-left px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-500 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="block px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-500 transition-colors no-underline"
                onClick={closeDrawer}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="block px-3 py-2.5 rounded-lg text-sm text-center bg-primary-500 hover:bg-primary-600 text-white font-medium transition-colors no-underline focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                onClick={closeDrawer}
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </nav>
  );
}

Navbar.propTypes = {};
