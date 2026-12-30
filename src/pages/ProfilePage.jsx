import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiLock,
  FiLogOut,
  FiSave,
  FiShield,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import SEO from '../components/SEO.jsx';
import PhoneField from '../components/PhoneField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { user, loading, isStaffOrAdmin, logout, updateProfile, changePassword } =
    useAuth();

  // View mode toggles
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Profile details state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Change password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setPhone(user.phone || '');
    setEmail(user.email || '');
  }, [user]);

  function handleCancelEdit() {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
    }
    setIsEditing(false);
  }

  function resetPasswordForm() {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
    setPasswordError('');
    setIsChangingPassword(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateProfile({
        fullName,
        phone,
        email,
      });
      toast.success('Profile updated');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordError('');

    if (!oldPassword) {
      setPasswordError('Please enter your old password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    if (newPassword === oldPassword) {
      setPasswordError('New password must be different from your old password.');
      return;
    }

    setPasswordSubmitting(true);
    try {
      await changePassword({
        currentPassword: oldPassword,
        newPassword,
      });
      toast.success('Password updated successfully');
      resetPasswordForm();
    } catch (err) {
      const msg = err.message || 'Failed to update password';
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setPasswordSubmitting(false);
    }
  }

  return (
    <main className="max-w-md mx-auto px-4 sm:px-6 py-12 space-y-6">
      <SEO
        title="My Profile | ErrandBay"
        description="View and update your ErrandBay account details."
        noindex
      />

      <div className="flex items-center gap-3">
        <FiUser className="text-2xl text-slate-700" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Profile
          </h1>
          <p className="text-sm text-slate-500">
            View or update your account details
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-500">
          Loading profile...
        </div>
      ) : !user ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <p className="text-sm text-slate-600">
            You need to be signed in to view or update your profile.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800"
          >
            Sign In
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          {/* Header with role badge */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">
                Account Role
              </p>
              <span className="inline-flex mt-1 rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-medium capitalize">
                {user.role}
              </span>
            </div>
            {isStaffOrAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
              >
                <FiShield /> Console
              </Link>
            )}
          </div>

          {/* 1. Read-Only Profile View */}
          {!isEditing && !isChangingPassword && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Full Name
                </p>
                <p className="text-sm font-medium text-slate-900 mt-0.5">
                  {user.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Phone Number
                </p>
                <p className="text-sm font-medium text-slate-900 mt-0.5">
                  {user.phone}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Email
                </p>
                <p className="text-sm font-medium text-slate-900 mt-0.5">
                  {user.email || 'Not provided'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800"
                >
                  <FiEdit2 /> Edit Profile
                </button>
                <button
                  type="button"
                  onClick={() => setIsChangingPassword(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 text-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  <FiLock /> Change Password
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 text-rose-700 px-4 py-2 text-sm font-medium hover:bg-rose-50"
                >
                  <FiLogOut /> Sign Out
                </button>
              </div>
            </div>
          )}

          {/* 2. Edit Profile Details Form */}
          {isEditing && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name *
                </label>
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

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                >
                  <FiSave /> {submitting ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 text-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  <FiX /> Cancel
                </button>
              </div>
            </form>
          )}

          {/* 3. Change Password Form */}
          {isChangingPassword && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Change Password
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter your old password, then your new password twice.
                </p>
              </div>

              {passwordError && (
                <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                  {passwordError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Old Password *
                </label>
                <div className="relative">
                  <input
                    type={showOld ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter old password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld((prev) => !prev)}
                    aria-label={showOld ? 'Hide old password' : 'Show old password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800"
                  >
                    {showOld ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showNew ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((prev) => !prev)}
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800"
                  >
                    {showNew ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? 'Hide confirm new password'
                        : 'Show confirm new password'
                    }
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800"
                  >
                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="mt-1 text-xs text-rose-600">
                    Passwords do not match
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                >
                  <FiLock />{' '}
                  {passwordSubmitting ? 'Updating...' : 'Update Password'}
                </button>
                <button
                  type="button"
                  onClick={resetPasswordForm}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 text-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  <FiX /> Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </main>
  );
}