import { useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext.jsx';

export default function StaffLoginCard({ onSignedIn }) {
  const { user, login, logout } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSigningIn(true);
    try {
      const signedInUser = await login({ identifier, password });
      if (signedInUser.role !== 'staff' && signedInUser.role !== 'admin') {
        toast.warning('This account does not have staff or admin privileges.');
      }
      setPassword('');
      onSignedIn?.(signedInUser);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
    >
      <h2 className="font-semibold text-lg text-slate-900">Staff &amp; Admin Sign In</h2>
      <p className="text-sm text-slate-500">
        {user
          ? `Signed in as ${user.fullName} (${user.role}), which lacks console access.`
          : 'Sign in with your registered Kenyan phone number (primary) or email.'}
      </p>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Phone Number or Email
        </label>
        <input
          type="text"
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="0712 345 678 or admin@errandbay.co.ke"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={signingIn}
          className="flex-1 rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {signingIn ? 'Signing in...' : 'Unlock Console'}
        </button>
        {user && (
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Switch Account
          </button>
        )}
      </div>
    </form>
  );
}