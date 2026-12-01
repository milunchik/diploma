'use client';

import { useState } from 'react';
import { authService } from '../services';
import type { AuthUser } from '../../../lib/api/types';

type AuthMode = 'login' | 'signup';

function AuthIcon({ name }: { name: 'person' | 'email' | 'lock' }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  if (name === 'person') return <svg {...common}><circle cx="12" cy="8" r="3.2" /><path d="M5.2 20c.5-3.5 3-5.4 6.8-5.4s6.3 1.9 6.8 5.4" /></svg>;
  if (name === 'email') return <svg {...common}><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m4.5 7 7.5 6 7.5-6" /></svg>;
  return <svg {...common}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
}

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 12s3.4-5.5 9.5-5.5 9.5 5.5 9.5 5.5-3.4 5.5-9.5 5.5S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3l18 18" />
      <path d="M10.6 6.7A9.8 9.8 0 0 1 12 6.5c6.1 0 9.5 5.5 9.5 5.5a17.8 17.8 0 0 1-3 3.5M6.3 6.8C3.9 8.3 2.5 12 2.5 12S5.9 17.5 12 17.5c1.2 0 2.3-.2 3.3-.6" />
      <path d="M9.9 9.9a2.9 2.9 0 0 0 4.2 4.2" />
    </svg>
  );
}

function MarketplaceLogo({ onClick }: { onClick: () => void }) {
  return <button type="button" className="auth-logo" onClick={onClick} aria-label="Nexus Market home">
    <svg className="auth-logo-mark" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M10 17h28v23H10z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M17 17v-3.5a7 7 0 0 1 14 0V17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
    <span>Nexus Market</span>
  </button>;
}

function AuthField({ label, icon, type = 'text', value, onChange, placeholder, autoComplete, rightAction }: {
  label: string;
  icon: 'person' | 'email' | 'lock';
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  rightAction?: React.ReactNode;
}) {
  return <label className="auth-field">
    <span className="auth-field-label">{label}</span>
    <span className="auth-input-wrap">
      <span className="auth-input-icon"><AuthIcon name={icon} /></span>
      <input type={type} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} autoComplete={autoComplete} required />
      {rightAction}
    </span>
  </label>;
}

export function AuthPage({ mode, go, onAuthenticated }: { mode: AuthMode; go: (path: string) => void; onAuthenticated?: (user: AuthUser) => void }) {
  const isSignup = mode === 'signup';
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (isSignup) {
      if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
        setError('Password must be at least 8 characters and include an uppercase letter and a number.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!agreedToTerms) {
        setError('Please agree to the Terms of Service and Privacy Policy.');
        return;
      }
    }

    setPending(true);
    try {
      const user = isSignup
        ? (await authService.signUp(email.trim(), fullName.trim(), password), await authService.me())
        : (await authService.signIn(email.trim(), password), await authService.me());
      onAuthenticated?.(user);
      go(user.role === 'buyer' ? '/shop' : `/${user.role}`);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Something went wrong. Please try again.');
    } finally {
      setPending(false);
    }
  };

  return <main className={`auth-page auth-page-${mode}`}>
    <span className="auth-decoration auth-decoration-top" aria-hidden="true" />
    <span className="auth-decoration auth-decoration-bottom" aria-hidden="true" />
    <div className="auth-content">
      <MarketplaceLogo onClick={() => go('/shop')} />
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-heading">
          <p className="auth-eyebrow">{isSignup ? 'Create account' : 'Welcome back'}</p>
          <h1 id="auth-title">{isSignup ? 'Sign up' : 'Sign in'}</h1>
          <p>{isSignup ? 'Create your Nexus Market account to shop, save favorites, get recommendations, and more.' : 'Access your account to shop, manage your orders, and personalize your experience.'}</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          {isSignup ? <AuthField label="Full name" icon="person" value={fullName} onChange={setFullName} placeholder="Enter your full name" autoComplete="name" /> : null}
          <AuthField label="Email" icon="email" type="email" value={email} onChange={setEmail} placeholder="Enter your email" autoComplete="email" />
          <AuthField label="Password" icon="lock" type={showPassword ? 'text' : 'password'} value={password} onChange={setPassword} placeholder={isSignup ? 'Create a password' : 'Enter your password'} autoComplete={isSignup ? 'new-password' : 'current-password'} rightAction={<button type="button" className="auth-password-toggle" onClick={() => setShowPassword(current => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}><EyeIcon visible={showPassword} /></button>} />
          {isSignup ? <AuthField label="Confirm password" icon="lock" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={setConfirmPassword} placeholder="Confirm your password" autoComplete="new-password" rightAction={<button type="button" className="auth-password-toggle" onClick={() => setShowConfirmPassword(current => !current)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}><EyeIcon visible={showConfirmPassword} /></button>} /> : null}

          {isSignup ? <label className="auth-terms"><input type="checkbox" checked={agreedToTerms} onChange={event => setAgreedToTerms(event.target.checked)} /><span>I agree to the <span className="auth-underlined">Terms of Service</span> and <span className="auth-underlined">Privacy Policy</span>.</span></label> : <div className="auth-options"><label className="auth-remember"><input type="checkbox" checked={rememberMe} onChange={event => setRememberMe(event.target.checked)} /><span>Remember me</span></label><button type="button" className="auth-inline-link" onClick={() => { setNotice('Password recovery is not connected in this frontend demo yet.'); setError(''); }}>Forgot password?</button></div>}

          {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
          {notice ? <p className="auth-feedback" role="status">{notice}</p> : null}
          <button type="submit" className="auth-submit" disabled={pending}>{pending ? (isSignup ? 'Creating account…' : 'Signing in…') : (isSignup ? 'Create account' : 'Sign in')}</button>
        </form>
        <div className="auth-divider" />
        <p className="auth-footer">{isSignup ? 'Already have an account?' : 'Don’t have an account?'} <button type="button" className="auth-inline-link auth-footer-link" onClick={() => go(isSignup ? '/login' : '/signup')}>{isSignup ? 'Sign in' : 'Sign up'}</button></p>
      </section>
    </div>
  </main>;
}
