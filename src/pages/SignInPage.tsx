import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  Droplet,
  Eye,
  EyeOff,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  Phone,
  Shield,
  User,
} from 'lucide-react';
import { ROLE_PRESETS } from '../data/seed';
import { useEspada } from '../store/EspadaContext';
import { UserRole } from '../types/espada';

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  patient: <User className="w-5 h-5" aria-hidden="true" />,
  donor: <HeartHandshake className="w-5 h-5" aria-hidden="true" />,
  hospital: <Building2 className="w-5 h-5" aria-hidden="true" />,
  'blood-bank': <Droplet className="w-5 h-5" aria-hidden="true" />,
  admin: <Shield className="w-5 h-5" aria-hidden="true" />,
};

export const SignInPage: React.FC = () => {
  const { signInAsRole, signInPatient, registerPatient } = useEspada();
  const navigate = useNavigate();
  const location = useLocation();

  const initialPatientMode =
    location.pathname === '/patient-auth' ||
    new URLSearchParams(location.search).get('role') === 'patient';

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    initialPatientMode ? 'patient' : 'blood-bank'
  );
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(
    initialPatientMode && new URLSearchParams(location.search).get('mode') === 'signup'
      ? 'signup'
      : 'signin'
  );

  // Sign In fields
  const [identifier, setIdentifier] = useState(
    ROLE_PRESETS[initialPatientMode ? 'patient' : 'blood-bank'].identifier
  );
  const [password, setPassword] = useState('espada-demo-2026');
  const [showPassword, setShowPassword] = useState(false);

  // Patient Sign Up fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [signupPassword, setSignupPassword] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (location.pathname === '/patient-auth') {
      setSelectedRole('patient');
      setIdentifier(ROLE_PRESETS.patient.identifier);
    }
  }, [location.pathname]);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setIdentifier(ROLE_PRESETS[role].identifier);
    if (role !== 'patient') setAuthMode('signin');
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (selectedRole === 'patient' && authMode === 'signup') {
      if (!fullName.trim() || !phone.trim() || !email.trim() || !signupPassword.trim()) {
        setFeedback({
          type: 'error',
          text: 'Please fill in your full name, mobile number, email, and password.',
        });
        return;
      }
      const res = registerPatient({
        name: fullName,
        phone,
        email,
        city,
        password: signupPassword,
      });
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Patient account ${res.session.userId} created. Entering your portal...`,
      });
      setTimeout(() => navigate('/patient'), 250);
      return;
    }

    if (!identifier.trim() || !password.trim()) {
      setFeedback({
        type: 'error',
        text: 'Please enter both your registered email or mobile number and password.',
      });
      return;
    }

    if (selectedRole === 'patient') {
      const res = signInPatient(identifier, password);
      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Signed in as ${res.session.displayName}. Entering Patient Portal...`,
      });
      setTimeout(() => navigate('/patient'), 250);
      return;
    }

    signInAsRole(selectedRole, identifier);
    setFeedback({
      type: 'success',
      text: `Authenticated as ${ROLE_PRESETS[selectedRole].label}. Entering workspace...`,
    });
    setTimeout(() => {
      navigate(ROLE_PRESETS[selectedRole].defaultRoute);
    }, 250);
  };

  const handleOneClickDemo = (role: UserRole) => {
    signInAsRole(role);
    navigate(ROLE_PRESETS[role].defaultRoute);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Minimal Auth Header */}
      <header className="bg-surface-card border-b border-border">
        <div className="max-w-5xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <span className="w-8 h-8 rounded bg-primary-muted text-on-primary-muted flex items-center justify-center">
              <Droplet className="w-4 h-4 text-primary" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-title-md text-on-surface leading-none">ESPADA</span>
              <span className="text-label-md text-secondary-text leading-none mt-gutter-xs">
                Blood Network
              </span>
            </div>
          </Link>
          <Link
            to="/"
            className="text-label-lg text-secondary-text hover:text-on-surface transition-colors duration-state-change"
          >
            Back to home
          </Link>
        </div>
      </header>

      {/* Centered Auth Container */}
      <main className="flex-1 flex items-center justify-center px-gutter-lg py-section">
        <div className="w-full max-w-xl bg-surface-card border border-border rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {selectedRole === 'patient' && authMode === 'signup'
                ? 'Create a Patient Account'
                : 'Sign in to ESPADA'}
            </h1>
            <p className="text-body-md text-secondary-text">
              {selectedRole === 'patient' && authMode === 'signup'
                ? 'Register your contact details so blood banks can verify who is requesting blood.'
                : 'Select your account role to continue to your dedicated workspace.'}
            </p>
          </div>

          {/* Role Selector */}
          <fieldset className="flex flex-col gap-gutter-sm">
            <legend className="text-label-lg text-on-surface mb-gutter-xs">Account role</legend>
            <div
              className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm"
              role="radiogroup"
              aria-label="Select user role"
            >
              {(['patient', 'donor', 'hospital', 'blood-bank', 'admin'] as UserRole[]).map(
                (role) => {
                  const active = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectRole(role)}
                      className={`flex flex-col items-center justify-center gap-gutter-xs p-gutter-sm rounded border transition-colors duration-state-change ${
                        active
                          ? 'border-primary bg-primary-muted text-on-primary-muted'
                          : 'border-border bg-surface-card text-secondary-text hover:border-primary hover:text-on-surface'
                      }`}
                    >
                      {ROLE_ICONS[role]}
                      <span className="text-label-md">{ROLE_PRESETS[role].label}</span>
                    </button>
                  );
                }
              )}
            </div>
            <p className="text-body-sm text-secondary-text">{ROLE_PRESETS[selectedRole].note}</p>
          </fieldset>

          {/* Patient Sign In / Sign Up Toggle */}
          {selectedRole === 'patient' && (
            <div className="grid grid-cols-2 gap-gutter-xs p-1 rounded bg-surface-subtle border border-border">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signin');
                  setFeedback(null);
                }}
                className={`py-gutter-xs rounded-sm text-label-lg transition-colors duration-state-change ${
                  authMode === 'signin'
                    ? 'bg-surface-card text-on-surface border border-border font-medium'
                    : 'text-secondary-text hover:text-on-surface'
                }`}
              >
                Patient Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setFeedback(null);
                }}
                className={`py-gutter-xs rounded-sm text-label-lg transition-colors duration-state-change ${
                  authMode === 'signup'
                    ? 'bg-surface-card text-on-surface border border-border font-medium'
                    : 'text-secondary-text hover:text-on-surface'
                }`}
              >
                Patient Sign Up
              </button>
            </div>
          )}

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            {selectedRole === 'patient' && authMode === 'signup' ? (
              <>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-lg text-on-surface">Full name</span>
                  <div className="relative flex items-center">
                    <User
                      className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rohan Sharma"
                      required
                      className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-lg text-on-surface">Mobile number</span>
                    <div className="relative flex items-center">
                      <Phone
                        className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98450 00000"
                        required
                        className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="text-label-lg text-on-surface">City</span>
                    <div className="relative flex items-center">
                      <MapPin
                        className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bengaluru"
                        required
                        className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-lg text-on-surface">Email address</span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan.sharma@example.org"
                      required
                      className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-lg text-on-surface">Create password</span>
                  <div className="relative flex items-center">
                    <Lock
                      className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      required
                      className="w-full pl-10 pr-10 py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-gutter-sm p-gutter-xs text-secondary-text hover:text-on-surface rounded-sm"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </label>
              </>
            ) : (
              <>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="text-label-lg text-on-surface">
                    Registered mobile number or email
                  </span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={ROLE_PRESETS[selectedRole].identifier}
                      required
                      className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
                    />
                  </div>
                </label>

                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="text-label-lg text-on-surface">
                      Password
                    </label>
                    <span className="text-label-md text-secondary-text">Demo pre-filled</span>
                  </div>
                  <div className="relative flex items-center">
                    <Lock
                      className="w-4 h-4 absolute left-gutter-md text-secondary-text pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full pl-10 pr-10 py-gutter-sm rounded bg-surface-card text-on-surface border border-border placeholder:text-secondary-text text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-state-change"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-gutter-sm p-gutter-xs text-secondary-text hover:text-on-surface rounded-sm"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            {feedback && (
              <div
                role="alert"
                className={`rounded p-gutter-sm border text-body-sm ${
                  feedback.type === 'error'
                    ? 'bg-muted-red border-blood-red text-on-muted-red'
                    : 'bg-primary-muted border-primary text-on-primary-muted'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:bg-primary-hover text-label-lg transition-colors duration-state-change mt-gutter-xs"
            >
              {selectedRole === 'patient' && authMode === 'signup'
                ? 'Create Patient Account'
                : `Sign in as ${ROLE_PRESETS[selectedRole].label}`}
            </button>
          </form>

          {/* One-Click Demo Access */}
          <div className="pt-gutter-md border-t border-border flex flex-col gap-gutter-sm">
            <span className="text-label-md text-secondary-text">
              Quick demo access (one-click sign in)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-xs">
              {(['patient', 'blood-bank', 'hospital', 'donor', 'admin'] as UserRole[]).map(
                (role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleOneClickDemo(role)}
                    className="px-gutter-sm py-gutter-xs rounded border border-border bg-surface hover:bg-surface-subtle text-label-md text-on-surface transition-colors duration-state-change"
                  >
                    {ROLE_PRESETS[role].label}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
