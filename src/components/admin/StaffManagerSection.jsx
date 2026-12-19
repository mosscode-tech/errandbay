import { useState } from 'react';
import { toast } from 'react-toastify';
import PhoneField from '../PhoneField.jsx';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  role: 'staff',
};

export default function StaffManagerSection({ apiUrl, token, staffUsers, loading, onChanged }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [creating, setCreating] = useState(false);

  async function handleCreateStaff(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch(`${apiUrl}/api/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to create staff user');

      toast.success(`Added ${data.user.role}: ${data.user.fullName}`);
      setForm(EMPTY_FORM);
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(userRow) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/users/${userRow.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !userRow.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Status update failed');

      toast.success(
        `${userRow.fullName} is now ${data.user.isActive ? 'active' : 'inactive'}`
      );
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleRoleChange(userRow, nextRole) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/users/${userRow.id}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Role update failed');

      toast.success(`${userRow.fullName} role set to ${data.user.role}`);
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleRemoveUser(userRow) {
    try {
      const res = await fetch(`${apiUrl}/api/admin/users/${userRow.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to remove user');

      toast.success(`Removed ${userRow.fullName}`);
      onChanged?.();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form
        onSubmit={handleCreateStaff}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 lg:col-span-1 h-fit"
      >
        <h2 className="font-semibold text-lg text-slate-900">Add Staff / Admin</h2>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <PhoneField
          value={form.phone}
          onChange={(val) => setForm((p) => ({ ...p, phone: val }))}
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email (Optional)</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
          <select
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white"
          >
            <option value="staff">Staff / Rider</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Temporary Password *
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="w-full rounded-lg bg-slate-900 text-white py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {creating ? 'Creating...' : 'Create Account'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto lg:col-span-2 h-fit">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="py-3 px-4">Name</th>
              <th className="py-3 px-4">Phone</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {staffUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-slate-500">
                  {loading ? 'Loading staff...' : 'No staff accounts found.'}
                </td>
              </tr>
            ) : (
              staffUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-medium">{u.fullName}</td>
                  <td className="py-3 px-4">{u.phone}</td>
                  <td className="py-3 px-4">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value)}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                    >
                      <option value="staff">staff</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        u.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(u)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveUser(u)}
                      className="rounded-lg border border-rose-200 text-rose-700 px-2.5 py-1 text-xs font-medium hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}