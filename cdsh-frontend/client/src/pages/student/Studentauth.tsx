import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authAPI } from '@/lib/api';
import { toast } from 'sonner';
import { Loader2, Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useLocation } from 'wouter';
import './Studentauth.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */
type Mode = 'login' | 'signup';

interface LoginErrors {
  email?: string;
  password?: string;
}

interface SignupErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

/* ─── Password strength helper ───────────────────────────────────────────────── */
function getStrength(pw: string) {
  return {
    hasLength:    pw.length >= 6,
    hasUppercase: /[A-Z]/.test(pw),
    hasLowercase: /[a-z]/.test(pw),
    hasNumber:    /[0-9]/.test(pw),
  };
}

const strengthLabels = ['', 'Weak', 'Weak', 'Fair', 'Strong'];

/* ─── Reusable input row ─────────────────────────────────────────────────────── */
interface FieldProps {
  label: string;
  error?: string;
  icon: React.ReactNode;
  right?: React.ReactNode;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
}

function Field({ label, error, icon, right, inputProps }: FieldProps) {
  return (
    <div className="sa-field">
      <label className="sa-label">{label}</label>
      <div className="sa-input-wrap">
        <span className="sa-input-icon">{icon}</span>
        <input
          {...inputProps}
          className={`sa-input${right ? ' has-right' : ''}${error ? ' error' : ''}`}
        />
        {right}
      </div>
      {error && <span className="sa-error">{error}</span>}
    </div>
  );
}

/* ─── Component ──────────────────────────────────────────────────────────────── */
export default function StudentAuth() {
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<Mode>('login');
  const [isLoading, setIsLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});

  // Signup state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [signupErrors, setSignupErrors] = useState<SignupErrors>({});

  /* ── Validation ── */
  const validateLogin = (): boolean => {
    const errs: LoginErrors = {};
    if (!loginEmail) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail)) errs.email = 'Enter a valid email';
    if (!loginPassword) errs.password = 'Password is required';
    else if (loginPassword.length < 6) errs.password = 'Minimum 6 characters';
    setLoginErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateSignup = (): boolean => {
    const errs: SignupErrors = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required';
    else if (fullName.trim().length < 2) errs.fullName = 'At least 2 characters';
    if (!signupEmail) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail)) errs.email = 'Enter a valid email';
    if (!signupPassword) errs.password = 'Password is required';
    else if (signupPassword.length < 6) errs.password = 'Minimum 6 characters';
    if (!confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (signupPassword !== confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setSignupErrors(errs);
    return Object.keys(errs).length === 0;
  };

  /* ── Handlers ── */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;
    setIsLoading(true);
    try {
      const response = await authAPI.login(loginEmail, loginPassword);
      const { access_token, user } = response.data;
      if (user.role !== 'student') {
        toast.error('This login is for students only.');
        return;
      }
      login(user, access_token);
      toast.success('Welcome back!');
      navigate('/student/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Login failed. Please try again.');
      setLoginPassword('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignup()) return;
    setIsLoading(true);
    try {
      await authAPI.register(signupEmail, signupPassword, fullName);
      toast.success('Account created! Logging you in…');
      const loginResponse = await authAPI.login(signupEmail, signupPassword);
      const { access_token, user } = loginResponse.data;
      login(user, access_token);
      navigate('/student/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.msg || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    // reset errors on switch
    setLoginErrors({});
    setSignupErrors({});
  };

  /* ── Password strength ── */
  const pwStrength = getStrength(signupPassword);
  const score = Object.values(pwStrength).filter(Boolean).length;

  /* ── Eye-toggle button ── */
  const EyeBtn = ({ show, onToggle }: { show: boolean; onToggle: () => void }) => (
    <button
      type="button"
      className="sa-toggle-vis"
      onClick={onToggle}
      disabled={isLoading}
      tabIndex={-1}
    >
      {show ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );

  return (
    <div className="sa-page">
      {/* ── Left branding panel ── */}
      <div className="sa-left">
        <div className="sa-left-grain" />
        <div className="sa-left-inner">
          <div className="sa-brand">
            <div className="sa-brand-mark">CDSH</div>
            <span className="sa-brand-name">Student Portal</span>
          </div>

          <h1 className="sa-left-headline">
            Your academic<br /><em>journey</em> starts<br />here.
          </h1>
          <p className="sa-left-sub">
            Access opportunities, track achievements, and grow your career — all in one place built for students.
          </p>

          <div className="sa-features">
            {[
              'Browse curated career opportunities',
              'Register for networking events',
              'Earn badges and track achievements',
              'Complete your profile to stand out',
            ].map((f) => (
              <div key={f} className="sa-feature">
                <span className="sa-feature-dot" />
                <span className="sa-feature-text">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="sa-right">
        <div className="sa-card">
          {/* Mobile brand */}
          <div className="sa-mobile-brand">
            <div className="sa-mobile-brand-mark">CDSH</div>
            <span className="sa-mobile-brand-name">Student Portal</span>
          </div>

          {/* Heading */}
          <div className="sa-card-header">
            <h1 className="sa-heading">
              {mode === 'login' ? 'Welcome back' : 'Join CDSH'}
            </h1>
            <p className="sa-subheading">
              {mode === 'login'
                ? 'Sign in to your student account'
                : 'Create your student account today'}
            </p>
          </div>

          {/* Tab toggle */}
          <div className="sa-toggle">
            <button
              className={`sa-toggle-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
              disabled={isLoading}
            >
              Sign In
            </button>
            <button
              className={`sa-toggle-btn ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => switchMode('signup')}
              disabled={isLoading}
            >
              Create Account
            </button>
          </div>

          {/* ── LOGIN FORM ── */}
          <div className={`sa-form-panel ${mode !== 'login' ? 'hidden' : ''}`}>
            <form className="sa-form" onSubmit={handleLogin} noValidate>
              <Field
                label="Email Address"
                error={loginErrors.email}
                icon={<Mail size={15} />}
                inputProps={{
                  type: 'email',
                  value: loginEmail,
                  placeholder: 'you@example.com',
                  disabled: isLoading,
                  autoComplete: 'email',
                  onChange: (e) => {
                    setLoginEmail(e.target.value);
                    if (loginErrors.email) setLoginErrors({ ...loginErrors, email: undefined });
                  },
                }}
              />

              <Field
                label="Password"
                error={loginErrors.password}
                icon={<Lock size={15} />}
                right={<EyeBtn show={showLoginPw} onToggle={() => setShowLoginPw((p) => !p)} />}
                inputProps={{
                  type: showLoginPw ? 'text' : 'password',
                  value: loginPassword,
                  placeholder: '••••••••',
                  disabled: isLoading,
                  autoComplete: 'current-password',
                  onChange: (e) => {
                    setLoginPassword(e.target.value);
                    if (loginErrors.password) setLoginErrors({ ...loginErrors, password: undefined });
                  },
                }}
              />

              <button type="submit" className="sa-submit" disabled={isLoading}>
                {isLoading
                  ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Signing in…</>
                  : <>Sign In <ArrowRight size={15} /></>}
              </button>
            </form>

            <div className="sa-footer" style={{ marginTop: 20 }}>
              <p className="sa-footer-text">
                Are you an admin?{' '}
                <button className="sa-footer-link" onClick={() => navigate('/admin/login')} disabled={isLoading}>
                  Admin Login
                </button>
              </p>
            </div>
          </div>

          {/* ── SIGNUP FORM ── */}
          <div className={`sa-form-panel ${mode !== 'signup' ? 'hidden' : ''}`}>
            <form className="sa-form" onSubmit={handleSignup} noValidate>
              <Field
                label="Full Name"
                error={signupErrors.fullName}
                icon={<User size={15} />}
                inputProps={{
                  type: 'text',
                  value: fullName,
                  placeholder: 'Jane Doe',
                  disabled: isLoading,
                  autoComplete: 'name',
                  onChange: (e) => {
                    setFullName(e.target.value);
                    if (signupErrors.fullName) setSignupErrors({ ...signupErrors, fullName: undefined });
                  },
                }}
              />

              <Field
                label="Email Address"
                error={signupErrors.email}
                icon={<Mail size={15} />}
                inputProps={{
                  type: 'email',
                  value: signupEmail,
                  placeholder: 'you@example.com',
                  disabled: isLoading,
                  autoComplete: 'email',
                  onChange: (e) => {
                    setSignupEmail(e.target.value);
                    if (signupErrors.email) setSignupErrors({ ...signupErrors, email: undefined });
                  },
                }}
              />

              <div className="sa-field">
                <label className="sa-label">Password</label>
                <div className="sa-input-wrap">
                  <span className="sa-input-icon"><Lock size={15} /></span>
                  <input
                    type={showSignupPw ? 'text' : 'password'}
                    value={signupPassword}
                    placeholder="••••••••"
                    disabled={isLoading}
                    autoComplete="new-password"
                    className={`sa-input has-right${signupErrors.password ? ' error' : ''}`}
                    onChange={(e) => {
                      setSignupPassword(e.target.value);
                      if (signupErrors.password) setSignupErrors({ ...signupErrors, password: undefined });
                    }}
                  />
                  <EyeBtn show={showSignupPw} onToggle={() => setShowSignupPw((p) => !p)} />
                </div>
                {signupErrors.password && <span className="sa-error">{signupErrors.password}</span>}

                {/* Strength indicator */}
                {signupPassword && (
                  <div className="sa-strength">
                    <div className="sa-strength-bars">
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className={`sa-strength-bar${score >= n ? ` lit-${n}` : ''}`}
                        />
                      ))}
                    </div>
                    <span className="sa-strength-label">{strengthLabels[score]}</span>
                  </div>
                )}
              </div>

              <Field
                label="Confirm Password"
                error={signupErrors.confirmPassword}
                icon={<Lock size={15} />}
                right={<EyeBtn show={showConfirmPw} onToggle={() => setShowConfirmPw((p) => !p)} />}
                inputProps={{
                  type: showConfirmPw ? 'text' : 'password',
                  value: confirmPassword,
                  placeholder: '••••••••',
                  disabled: isLoading,
                  autoComplete: 'new-password',
                  onChange: (e) => {
                    setConfirmPassword(e.target.value);
                    if (signupErrors.confirmPassword) setSignupErrors({ ...signupErrors, confirmPassword: undefined });
                  },
                }}
              />

              <button type="submit" className="sa-submit" disabled={isLoading}>
                {isLoading
                  ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Creating account…</>
                  : <>Create Account <ArrowRight size={15} /></>}
              </button>
            </form>

            <div className="sa-footer" style={{ marginTop: 16 }}>
              <p className="sa-footer-text">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}