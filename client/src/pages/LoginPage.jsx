import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { Terminal, Lock, Mail, User, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const passwordsMatch = password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email || !password) {
      setLocalError('Please fill in all required fields.');
      return;
    }

    if (!isLogin && !name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    if (!isLogin) {
      if (!confirmPassword) {
        setLocalError('Please re-enter your password to confirm.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match. Please re-enter the same password.');
        return;
      }
      setConfirmModalOpen(true);
      return;
    }

    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);

    if (res.success) {
      navigate(from, { replace: true });
    } else {
      setLocalError(res.message);
    }
  };

  const handleConfirmRegister = async () => {
    setSubmitting(true);
    const res = await register(name.trim(), email, password, confirmPassword);
    setSubmitting(false);

    if (res.success) {
      setConfirmModalOpen(false);
      navigate(from, { replace: true });
    } else {
      setConfirmModalOpen(false);
      setLocalError(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Subtle background ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Auth Container */}
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl p-6 sm:p-8 relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 border border-primary/30 text-primary mb-3 shadow-inner">
            <Terminal className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-white flex items-center justify-center gap-2">
            <span>PLACEMENT</span>
            <span className="text-primary">OS</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Build Skills. Track Progress. Get Placed.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-background p-1 rounded-xl border border-border mb-6">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setLocalError('');
              setConfirmPassword('');
              setConfirmModalOpen(false);
            }}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg transition-all ${
              isLogin
                ? 'bg-surface text-primary shadow-sm border border-border/70 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setLocalError('');
              setConfirmPassword('');
              setConfirmModalOpen(false);
            }}
            className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg transition-all ${
              !isLogin
                ? 'bg-surface text-primary shadow-sm border border-border/70 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert Banner */}
        {localError && (
          <div className="mb-5 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{localError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Sharma"
                  className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@placement.edu"
                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-background border border-border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-primary transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="p-1 text-slate-500 hover:text-slate-300 absolute right-3 top-2.5"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Re-enter Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-10 py-2.5 bg-background border rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none transition-colors font-mono ${
                    confirmPassword.length > 0
                      ? passwordsMatch
                        ? 'border-primary/60 focus:border-primary'
                        : 'border-rose-500/60 focus:border-rose-500'
                      : 'border-border focus:border-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="p-1 text-slate-500 hover:text-slate-300 absolute right-3 top-2.5"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirmPassword.length > 0 && (
                <p
                  className={`mt-1.5 text-[11px] font-mono flex items-center gap-1.5 ${
                    passwordsMatch ? 'text-primary' : 'text-rose-400'
                  }`}
                >
                  {passwordsMatch ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Both passwords match</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Passwords do not match</span>
                    </>
                  )}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-2.5 px-4 bg-primary hover:bg-primary-dark disabled:opacity-50 text-background font-semibold rounded-lg text-sm font-mono flex items-center justify-center gap-2 transition-all shadow-md shadow-primary/10"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                {isLogin ? 'Authenticating...' : 'Creating Account...'}
              </span>
            ) : (
              <>
                <span>{isLogin ? 'Enter Command Center' : 'Initialize Command Center'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Security badge footer */}
        <div className="mt-8 pt-4 border-t border-border flex items-center justify-center gap-2 text-[11px] font-mono text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          <span>bcrypt Hashing • Secure HTTP-Only Cookie</span>
        </div>
      </div>

      {/* Account Creation Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModalOpen}
        title="Confirm Account Details"
        message="Please confirm your account details and password match before saving your new account."
        variant="primary"
        confirmText="Save & Create Account"
        cancelText="Go Back"
        loading={submitting}
        details={[
          { label: 'Full Name', value: name.trim() },
          { label: 'Email Address', value: email },
          { label: 'Password Match', value: 'Verified' }
        ]}
        onConfirm={handleConfirmRegister}
        onCancel={() => setConfirmModalOpen(false)}
      />
    </div>
  );
}
