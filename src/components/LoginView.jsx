import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  ShieldIcon,
  UserIcon,
  CheckIcon,
} from './Icons.jsx';

export default function LoginView() {
  const {
    setView,
    loginRole,
    setLoginRole,
    login,
    registerUser,
    resendConfirmationEmail,
    sendPasswordResetEmail,
    currentUser,
    logout,
    isSupabaseConfigured,
  } = useStore();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' (user only)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = loginRole === 'admin';

  useEffect(() => {
    setErrors({});
    setAuthError('');
    setAuthSuccess('');
    setPendingVerifyEmail('');
    if (isAdmin) {
      setMode('signin');
    }
  }, [loginRole]);

  const handleRoleSwitch = (nextRole) => {
    setLoginRole(nextRole);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setErrors({});
    setAuthError('');
    setAuthSuccess('');
    setPendingVerifyEmail('');
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setAuthError('');
    setAuthSuccess('');
    setPendingVerifyEmail('');
  };

  const handleUseDemo = () => {
    if (isAdmin) {
      setEmail('admin@noise.in');
      setPassword('admin123');
    } else {
      setMode('signin');
      setEmail('user@noise.in');
      setPassword('user123');
    }
    setErrors({});
    setAuthError('');
    setAuthSuccess('');
    setPendingVerifyEmail('');
  };

  const validate = () => {
    const next = {};
    if (!isAdmin && mode === 'signup' && name.trim().length < 2) {
      next.name = 'Enter your full name.';
    }
    if (!email.trim() || !email.includes('@')) {
      next.email = 'Enter a valid email address.';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (!isAdmin && mode === 'signup' && password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setPendingVerifyEmail('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (!isAdmin && mode === 'signup') {
        const res = await registerUser({ name, email, password });
        if (!res.ok) {
          setAuthError(res.error);
          if (res.needsVerification) setPendingVerifyEmail(res.email || email.trim());
        }
        return;
      }

      const res = await login({ email, password, role: loginRole });
      if (!res.ok) {
        setAuthError(res.error);
        if (res.needsVerification) setPendingVerifyEmail(res.email || email.trim());
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setAuthError('');
    setAuthSuccess('');
    if (!email.trim() || !email.includes('@')) {
      setErrors({ email: 'Enter your email above to receive a reset link.' });
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await sendPasswordResetEmail(email);
      if (res.ok) {
        setAuthSuccess(res.msg);
      } else {
        setAuthError(res.error || 'Could not send reset email.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    const targetEmail = pendingVerifyEmail || email.trim();
    setAuthError('');
    setAuthSuccess('');
    setSubmitting(true);
    try {
      const res = await resendConfirmationEmail(targetEmail);
      if (res.ok) {
        setAuthSuccess(res.msg);
      } else {
        setAuthError(res.error || 'Could not resend verification email.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="container">
        <button
          type="button"
          className="checkout-back"
          onClick={() => {
            setView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <ArrowLeftIcon size={15} />
          Back to Store
        </button>

        {currentUser && (
          <div className="auth-active-banner">
            <div>
              Signed in as <strong>{currentUser.name}</strong> ({currentUser.email}) —{' '}
              <span className="auth-role-inline">
                {currentUser.role === 'admin' ? 'Administrator' : 'Customer'}
              </span>
            </div>
            <div className="auth-active-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setView(currentUser.role === 'admin' ? 'admin' : 'account')
                }
              >
                Open {currentUser.role === 'admin' ? 'Admin Portal' : 'Account'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={logout}
              >
                Sign out
              </button>
            </div>
          </div>
        )}

        <div className="auth-shell">
          <div className={`auth-aside${isAdmin ? ' auth-aside-admin' : ''}`}>
            <div className="auth-aside-top">
              <span className={`ds-wordmark${isAdmin ? ' ds-wordmark-inverse' : ''}`}>
                DEEP SOUND
              </span>
              <span className={`auth-pill${isAdmin ? ' auth-pill-admin' : ''}`}>
                {isAdmin ? 'Admin Portal' : 'Member Access'}
              </span>
            </div>

            <div className="auth-aside-body">
              <h1 className="auth-aside-title">
                {isAdmin
                  ? 'Manage orders, inventory, and accounts.'
                  : 'Track orders and save your everyday gear.'}
              </h1>
              <p className="auth-aside-desc">
                {isAdmin
                  ? 'Authorized store administrators can inspect live storefront revenue, update order fulfillment statuses, and review product stock.'
                  : 'Sign in for faster checkout, saved delivery details, wishlist access across sessions, and complete order history.'}
              </p>

              <ul className="auth-perks">
                {isAdmin ? (
                  <>
                    <li>
                      <CheckIcon size={14} />
                      Live order queue &amp; status updates
                    </li>
                    <li>
                      <CheckIcon size={14} />
                      Catalog pricing &amp; variant overview
                    </li>
                    <li>
                      <CheckIcon size={14} />
                      Registered customer directory
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <CheckIcon size={14} />
                      Pre-filled checkout &amp; order tracking
                    </li>
                    <li>
                      <CheckIcon size={14} />
                      Persistent wishlist &amp; shopping bag
                    </li>
                    <li>
                      <CheckIcon size={14} />
                      Exclusive seasonal promo access
                    </li>
                  </>
                )}
              </ul>
            </div>

            {!isAdmin && (
              <div className="auth-aside-media">
                <img
                  src="./images/editorial-audio.jpg"
                  alt="Deep Sound audio collection"
                />
              </div>
            )}
            {isAdmin && (
              <div className="auth-aside-meta">
                <div>
                  <span>Environment</span>
                  <strong>Client-side Demo</strong>
                </div>
                <div>
                  <span>Access Level</span>
                  <strong>Store Administrator</strong>
                </div>
              </div>
            )}
          </div>

          <div className="auth-card">
            <div className="auth-role-tabs" role="tablist" aria-label="Login type">
              <button
                type="button"
                role="tab"
                aria-selected={!isAdmin}
                className={`auth-role-tab${!isAdmin ? ' active' : ''}`}
                onClick={() => handleRoleSwitch('user')}
              >
                <UserIcon size={16} />
                User Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isAdmin}
                className={`auth-role-tab${isAdmin ? ' active' : ''}`}
                onClick={() => handleRoleSwitch('admin')}
              >
                <ShieldIcon size={16} />
                Admin Login
              </button>
            </div>

            <div className="auth-card-head">
              <h2>
                {isAdmin
                  ? 'Sign in as Administrator'
                  : mode === 'signup'
                  ? 'Create your account'
                  : 'Welcome back'}
              </h2>
              <p>
                {isAdmin
                  ? 'Use your Deep Sound admin credentials to open the management console.'
                  : mode === 'signup'
                  ? 'Register to track your orders and save favorites.'
                  : 'Enter your email and password to access your account.'}
              </p>
            </div>

            {!isAdmin && (
              <div className="auth-mode-row">
                <button
                  type="button"
                  className={`auth-mode-btn${mode === 'signin' ? ' active' : ''}`}
                  onClick={() => handleModeSwitch('signin')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className={`auth-mode-btn${mode === 'signup' ? ' active' : ''}`}
                  onClick={() => handleModeSwitch('signup')}
                >
                  Create Account
                </button>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              {authError && (
                <div className="auth-alert auth-alert-error" role="alert">
                  <div>{authError}</div>
                  {pendingVerifyEmail && (
                    <button
                      type="button"
                      className="auth-link-btn"
                      style={{ marginTop: 8 }}
                      disabled={submitting}
                      onClick={handleResendVerification}
                    >
                      Resend Verification Email
                    </button>
                  )}
                </div>
              )}

              {authSuccess && (
                <div className="auth-alert auth-alert-success" role="status">
                  {authSuccess}
                </div>
              )}

              {!isAdmin && mode === 'signup' && (
                <div className="field">
                  <label htmlFor="auth-name">Full Name</label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Priya Verma"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                    }}
                    className={errors.name ? 'has-error' : ''}
                  />
                  {errors.name && (
                    <span className="field-error">{errors.name}</span>
                  )}
                </div>
              )}

              <div className="field">
                <label htmlFor="auth-email">
                  {isAdmin ? 'Admin Email' : 'Email Address'}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder={isAdmin ? 'admin@noise.in' : 'you@example.com'}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  }}
                  className={errors.email ? 'has-error' : ''}
                />
                {errors.email && (
                  <span className="field-error">{errors.email}</span>
                )}
              </div>

              <div className="field">
                <label htmlFor="auth-password">Password</label>
                <div className="password-wrap">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      !isAdmin && mode === 'signup'
                        ? 'new-password'
                        : 'current-password'
                    }
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) {
                        setErrors((p) => ({ ...p, password: '' }));
                      }
                    }}
                    className={errors.password ? 'has-error' : ''}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                  </button>
                </div>
                {errors.password && (
                  <span className="field-error">{errors.password}</span>
                )}
              </div>

              {!isAdmin && mode === 'signup' && (
                <div className="field">
                  <label htmlFor="auth-confirm-password">Confirm Password</label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword) {
                        setErrors((p) => ({ ...p, confirmPassword: '' }));
                      }
                    }}
                    className={errors.confirmPassword ? 'has-error' : ''}
                  />
                  {errors.confirmPassword && (
                    <span className="field-error">{errors.confirmPassword}</span>
                  )}
                </div>
              )}

              {mode === 'signin' && (
                <div className="auth-row-between">
                  <label className="auth-checkbox">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                    />
                    <span>Keep me signed in</span>
                  </label>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                <LockIcon size={15} />
                {submitting
                  ? 'Please wait...'
                  : isAdmin
                  ? 'Sign In to Admin Portal'
                  : mode === 'signup'
                  ? 'Create Account'
                  : 'Sign In'}
              </button>
            </form>

            {!isSupabaseConfigured ? (
              <div className="auth-demo-box">
                <div className="auth-demo-head">
                  <span>Demo {isAdmin ? 'Admin' : 'User'} Credentials</span>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={handleUseDemo}
                  >
                    Auto-fill
                  </button>
                </div>
                <div className="auth-demo-grid">
                  <div>
                    <span>Email</span>
                    <code>{isAdmin ? 'admin@noise.in' : 'user@noise.in'}</code>
                  </div>
                  <div>
                    <span>Password</span>
                    <code>{isAdmin ? 'admin123' : 'user123'}</code>
                  </div>
                </div>
                <p className="auth-demo-note">
                  Frontend demo using browser <code>localStorage</code>. No real
                  credentials are transmitted or verified on a server.
                </p>
              </div>
            ) : (
              <div className="auth-demo-box">
                <p className="auth-demo-note">
                  {isAdmin
                    ? 'Connected to Supabase Auth. Sign in with your registered administrator account (role = admin in public.profiles).'
                    : 'Connected to Supabase Auth. Create an account or sign in with your registered email and password.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
