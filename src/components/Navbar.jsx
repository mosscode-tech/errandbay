import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FiShoppingCart, FiMenu, FiX, FiLogIn, FiLogOut, FiShield } from 'react-icons/fi';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const NAV_LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/parcel-delivery', label: 'Parcel' },
  { to: '/track', label: 'Track' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/blog', label: 'Blog' },
];

export default function Navbar({ onOpenCart }) {
  const { totalCount, subtotalKes } = useCart();
  const { user, isStaffOrAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const firstName = user?.fullName?.split(' ')[0] || 'Account';

  // Close mobile menu when navigating to a new route
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap transition-colors ${
      isActive
        ? 'text-slate-950 font-semibold underline underline-offset-8 decoration-2 decoration-slate-900'
        : 'text-slate-600 hover:text-slate-950 font-medium'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link
          to="/"
          className="font-bold text-lg sm:text-xl tracking-tight text-slate-900 shrink-0"
        >
          ErrandBay
        </Link>

        {/* Desktop & Tablet navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-6 text-sm"
        >
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions: Cart + Auth + Mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenCart?.()}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-2 text-sm font-medium text-slate-800 transition-colors"
            aria-label={`Open shopping cart with ${totalCount} items`}
          >
            <FiShoppingCart className="text-base shrink-0" />
            <span className="tabular-nums">{totalCount}</span>
            {subtotalKes > 0 && (
              <span className="hidden sm:inline text-xs text-slate-600 tabular-nums">
                · KES {Number(subtotalKes).toLocaleString()}
              </span>
            )}
          </button>

          {isStaffOrAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800"
            >
              <FiShield className="text-base" /> Console
            </Link>
          )}

          {user ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800"
              title={`Signed in as ${user.fullName} (${user.role})`}
            >
              <FiLogOut className="text-base shrink-0" />
              <span className="hidden sm:inline">{firstName}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-2 text-sm font-medium text-white shrink-0"
            >
              <FiLogIn className="text-base shrink-0" />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
          </button>
        </div>
      </div>

      {/* Mobile collapsible menu */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2.5 text-sm ${
                  isActive
                    ? 'bg-slate-100 text-slate-950 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {isStaffOrAdmin && (
            <NavLink
              to="/admin"
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Admin Console
            </NavLink>
          )}

          <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            {user ? (
              <>
                <span className="text-xs text-slate-600 px-2">
                  {user.fullName} ({user.role})
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="w-full text-center rounded-lg bg-slate-900 text-white py-2 text-sm font-medium"
              >
                Login / Register
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}