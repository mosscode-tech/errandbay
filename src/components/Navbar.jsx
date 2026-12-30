import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { FiShoppingCart, FiMenu, FiX, FiLogIn, FiLogOut, FiShield, FiUser } from 'react-icons/fi';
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
  const [accountOpen, setAccountOpen] = useState(false);

  const headerRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const accountBtnRef = useRef(null);
  const firstName = user?.fullName?.split(' ')[0] || 'Account';

  // Close drawer and account popover on route change
  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  // Outside click + Escape while drawer or account popover is open
  useEffect(() => {
    if (!mobileOpen && !accountOpen) return;

    function handlePointerDown(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMobileOpen(false);
        setAccountOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        if (accountOpen) {
          setAccountOpen(false);
          accountBtnRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
          toggleBtnRef.current?.focus();
        }
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, accountOpen]);

  function handleLogout() {
    setMobileOpen(false);
    setAccountOpen(false);
    logout?.();
  }

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30 rounded-md px-1 py-0.5 ${
      isActive
        ? 'text-slate-950 font-semibold underline underline-offset-8 decoration-2 decoration-slate-900'
        : 'text-slate-600 hover:text-slate-950 font-medium'
    }`;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-2 min-[267px]:px-3 sm:px-6 h-16 flex items-center justify-between gap-1 min-[267px]:gap-2 min-w-0">
        <Link
          to="/"
          aria-label="ErrandBay Home"
          className="inline-flex items-center shrink-0 min-w-0"
        >
          <img
            src="/favicon.svg"
            alt="ErrandBay"
            className="h-6 w-8 min-[193px]:h-7 min-[193px]:w-10 min-[267px]:h-10 min-[267px]:w-16 min-[331px]:h-12 min-[331px]:w-20 min-[427px]:h-16 min-[427px]:w-24 object-contain"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6 text-sm"
        >
          {NAV_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 min-[267px]:gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenCart?.()}
            className="inline-flex items-center gap-1 min-[267px]:gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 px-1.5 min-[267px]:px-2.5 sm:px-3 py-1.5 min-[267px]:py-2 text-xs min-[267px]:text-sm font-medium text-slate-800 transition-colors whitespace-nowrap"
            aria-label={`Open shopping cart with ${totalCount} items`}
          >
            <FiShoppingCart className="text-sm min-[267px]:text-base shrink-0" />
            <span className="hidden min-[241px]:inline tabular-nums">{totalCount}</span>
            {subtotalKes > 0 && (
              <span className="hidden xl:inline text-xs text-slate-600 tabular-nums">
                · KES {Number(subtotalKes).toLocaleString()}
              </span>
            )}
          </button>

          {isStaffOrAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800 whitespace-nowrap"
            >
              <FiShield className="text-base shrink-0" />
              <span>Console</span>
            </Link>
          )}

          {user ? (
            <div className="relative">
              <button
                ref={accountBtnRef}
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                aria-label={`Account menu for ${user.fullName}`}
                className="inline-flex items-center gap-1 min-[267px]:gap-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 px-1.5 min-[267px]:px-2.5 sm:px-3 py-1.5 min-[267px]:py-2 text-xs min-[267px]:text-sm font-medium text-slate-800 whitespace-nowrap"
                title={`Signed in as ${user.fullName} (${user.role})`}
              >
                <FiUser className="text-sm min-[267px]:text-base shrink-0" />
                <span className="hidden sm:inline">{firstName}</span>
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-lg p-3 z-50"
                >
                  <div className="border-b border-slate-100 pb-2.5 mb-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500 capitalize mt-0.5">
                      {user.role}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors"
                    >
                      <FiUser className="text-base shrink-0" />
                      <span>Profile</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <FiLogOut className="text-base shrink-0" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              aria-label="Login"
              className="inline-flex items-center gap-1 min-[267px]:gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-1.5 min-[267px]:px-2.5 sm:px-3 py-1.5 min-[267px]:py-2 text-xs min-[267px]:text-sm font-medium text-white whitespace-nowrap shrink-0"
            >
              <FiLogIn className="text-sm min-[267px]:text-base shrink-0" />
              <span className="hidden min-[267px]:inline">Login</span>
            </Link>
          )}

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 min-[267px]:p-2 text-slate-700 hover:bg-slate-100 shrink-0"
          >
            {mobileOpen ? (
              <FiX className="text-base min-[267px]:text-lg" />
            ) : (
              <FiMenu className="text-base min-[267px]:text-lg" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth height collapse without focus traps when closed */}
      <div
        id="mobile-nav-drawer"
        inert={!mobileOpen}
        className={`lg:hidden grid transition-[grid-template-rows] duration-300 ease-out ${
          mobileOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="overflow-hidden border-t border-slate-200 bg-white"
        >
          <div className="px-4 py-3 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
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
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Admin Console
              </NavLink>
            )}

            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              {user ? (
                <>
                  <span className="text-xs text-slate-600 px-2 truncate">
                    {user.fullName} ({user.role})
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to="/profile"
                      tabIndex={mobileOpen ? 0 : -1}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      tabIndex={mobileOpen ? 0 : -1}
                      onClick={handleLogout}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center rounded-lg bg-slate-900 text-white py-2 text-sm font-medium hover:bg-slate-800"
                >
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}