import { useState } from 'react';
import { toast } from 'react-toastify';
import PhoneField from '../PhoneField.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function RegisterFormCard({ onSuccess }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const createdUser = await register({ fullName, phone, email, password });
      setPassword('');
      toast.success(`Account created for ${createdUser.fullName}`);
      onSuccess?.(createdUser);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-slate-900">Create Client Account</h2>
      <p className="text-sm text-slate-500">
        Phone number is required; email is optional.
      </p>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
        <input
          type="text"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Jane Wanjiku"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <PhoneField value={phone} onChange={setPhone} />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Email (Optional)
        </label>
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="jane@example.com"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Password (min 6 characters) *
        </label>
        <input
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a password"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
      >
        {submitting ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
}