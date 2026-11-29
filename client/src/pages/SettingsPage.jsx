import React, { useState } from 'react';
import { Settings, User, Lock, KeyRound, CheckCircle2, AlertCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, changePassword, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    if (newPassword.length < 6) {
      setStatusMessage({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatusMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    setLoading(true);
    const res = await changePassword(currentPassword, newPassword);
    setLoading(false);

    if (res.success) {
      setStatusMessage({ type: 'success', text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setStatusMessage({ type: 'error', text: res.message });
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="pb-4 border-b border-border">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Settings & Profile
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your developer profile, platform preferences, and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="bg-surface rounded-xl border border-border p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <User className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
              User Profile
            </h3>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div>
              <span className="text-slate-500 block mb-0.5">Full Name</span>
              <span className="text-slate-200 font-semibold text-sm">{user?.name || 'Developer'}</span>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">Email Address</span>
              <span className="text-slate-200">{user?.email}</span>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">User ID</span>
              <span className="text-slate-400 text-[11px] break-all">{user?.id}</span>
            </div>
            <div>
              <span className="text-slate-500 block mb-0.5">Account Created</span>
              <span className="text-slate-400">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Active'}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-mono transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out of Session</span>
            </button>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-surface rounded-xl border border-border p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <KeyRound className="w-4 h-4 text-secondary" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200 font-mono">
              Update Password
            </h3>
          </div>

          {statusMessage && (
            <div
              className={`p-3 rounded-lg text-xs font-mono flex items-start gap-2 ${
                statusMessage.type === 'success'
                  ? 'bg-primary/10 border border-primary/30 text-primary'
                  : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-secondary font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">New Password (Min 6)</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-secondary font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-secondary font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2 px-4 bg-secondary hover:bg-secondary-dark disabled:opacity-50 text-slate-900 font-semibold rounded-lg text-xs font-mono transition-colors shadow-sm"
            >
              {loading ? 'Updating Password...' : 'Save New Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
