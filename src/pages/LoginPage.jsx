import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiShield, FiUser } from 'react-icons/fi';
import SEO from '../components/SEO.jsx';
import LoginFormCard from '../components/auth/LoginFormCard.jsx';
import RegisterFormCard from '../components/auth/RegisterFormCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { user, loading, isStaffOrAdmin, logout } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const navigate = useNavigate();

  function handleAuthSuccess(signedInUser) {
    if (signedInUser?.role === 'admin' || signedInUser?.role === 'staff') {
      navigate('/admin');
    } else {
      navigate('/shop');
    }
  }

  return (
    <main className="max-w-md mx-auto px-4 sm:px-6 py-12">
      <SEO
        title="Account Sign In | ErrandBay"
        description="Sign in or register with your phone number on ErrandBay."
        noindex
      />

      <div className="flex items-center gap-3 mb-6">
        <FiUser className="text-2xl text-slate-700" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">ErrandBay Account</h1>
          <p className="text-sm text-slate-500">Phone-first access for clients, staff, and admin</p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">
          Checking session...
        </div>
      ) : user ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400">Active Session</p>
            <h2 className="text-lg font-semibold text-slate-900 mt-1">{user.fullName}</h2>
            <p className="text-sm text-slate-600">{user.phone}</p>
            {user.email && <p className="text-sm text-slate-500">{user.email}</p>}
            <span className="inline-flex mt-2 rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-medium capitalize">
              {user.role}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              to="/shop"
              className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800"
            >
              Continue Shopping
            </Link>
            {isStaffOrAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
              >
                <FiShield /> Dispatch Console
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 text-rose-700 px-4 py-2 text-sm font-medium hover:bg-rose-50"
            >
              <FiLogOut /> Sign Out
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-lg py-2 text-sm font-medium ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-lg py-2 text-sm font-medium ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          {mode === 'login' ? (
            <LoginFormCard onSuccess={handleAuthSuccess} />
          ) : (
            <RegisterFormCard onSuccess={handleAuthSuccess} />
          )}
        </div>
      )}
    </main>
  );
}