import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Info, LockKeyhole, ShieldCheck } from 'lucide-react';
import './consumer-auth.css';

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';
type ContactMethod = 'email' | 'mobile';
type Notice = { kind: 'info' | 'error'; message: string };

function ContactField({
  method,
  onMethodChange,
  value,
  onChange,
  autoComplete = 'email',
  label,
}: {
  method: ContactMethod;
  onMethodChange: (method: ContactMethod) => void;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  label?: string;
}) {
  const isMobile = method === 'mobile';
  const fieldLabel = label ?? (isMobile ? 'Mobile number' : 'Email address');

  return (
    <div className="va-field">
      <div className="va-field-topline">
        <label htmlFor="va-contact">{fieldLabel}</label>
        <div className="va-contact-switch" role="group" aria-label="Contact method">
          <button type="button" aria-pressed={!isMobile} onClick={() => onMethodChange('email')}>Email</button>
          <button type="button" aria-pressed={isMobile} onClick={() => onMethodChange('mobile')}>Mobile</button>
        </div>
      </div>
      <div className={`va-input-wrap${isMobile ? ' va-phone-input' : ''}`}>
        {isMobile && <span className="va-country-code" aria-label="India country code">+91</span>}
        <input
          id="va-contact"
          name={isMobile ? 'mobile' : 'email'}
          type={isMobile ? 'tel' : 'email'}
          inputMode={isMobile ? 'numeric' : 'email'}
          autoComplete={isMobile ? 'tel-national' : autoComplete}
          value={value}
          onChange={event => onChange(isMobile ? event.target.value.replace(/\D/g, '').slice(0, 10) : event.target.value)}
          required
          maxLength={isMobile ? 10 : undefined}
          pattern={isMobile ? '[6-9][0-9]{9}' : undefined}
          placeholder={isMobile ? '98765 43210' : 'you@example.com'}
          aria-describedby={isMobile ? 'va-contact-hint' : undefined}
        />
      </div>
      {isMobile && <span id="va-contact-hint" className="va-field-hint">Enter a 10-digit Indian mobile number.</span>}
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  minLength,
  strength = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  minLength?: number;
  strength?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const criteria = [
    value.length >= 8,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /[0-9]/.test(value),
    value.length >= 12 || /[^A-Za-z0-9]/.test(value),
  ];
  const score = criteria.filter(Boolean).length;
  const strengthLabel = !value ? 'Not entered' : score >= 3 ? 'Strong' : score >= 2 ? 'Fair' : 'Needs work';

  return (
    <div className="va-field">
      <label htmlFor={id}>{label}</label>
      <div className="va-input-wrap va-password-wrap">
        <LockKeyhole size={17} aria-hidden="true" />
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={event => onChange(event.target.value)}
          required
          minLength={minLength}
          placeholder={strength ? 'At least 8 characters' : 'Password'}
          aria-describedby={strength ? `${id}-strength` : undefined}
        />
        <button
          className="va-password-toggle"
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible(current => !current)}
        >
          {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </div>
      {strength && (
        <div id={`${id}-strength`} className="va-strength" aria-live="polite">
          <div className="va-strength-meter" role="progressbar" aria-label="Password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={score}>
            {criteria.map((matched, index) => <span className={matched ? 'is-filled' : ''} key={index} />)}
          </div>
          <span>Password strength: <strong>{strengthLabel}</strong></span>
        </div>
      )}
    </div>
  );
}

function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="va-google-button" type="button" onClick={onClick}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
        <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z" />
        <path fill="#FBBC05" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.8a20 20 0 0 0 0 18l6.8-5.3Z" />
        <path fill="#EA4335" d="M24 11.9c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4Z" />
      </svg>
      Continue with Google
    </button>
  );
}

function StatusNotice({ notice }: { notice: Notice | null }) {
  if (!notice) return null;
  return (
    <div className={`va-notice va-notice-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
      <Info size={17} aria-hidden="true" />
      <p>{notice.message}</p>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="va-brand-panel" aria-label="The VERITY approach">
      <div className="va-brand-copy">
        <span className="va-brand-kicker"><ShieldCheck size={15} aria-hidden="true" /> A clearer way to choose</span>
        <h2>Trust the details.<br />Choose with clarity.</h2>
        <p>Real customer experiences help you see beyond a score and make decisions that feel right for you.</p>
      </div>
      <div className="va-story-visual" aria-hidden="true">
        <div className="va-story-card">
          <div className="va-story-card-head"><span className="va-story-mark">V</span><span>THE DETAILS MATTER</span><span className="va-story-check"><Check size={13} /></span></div>
          <div className="va-story-rule va-story-rule-wide" />
          <div className="va-story-rule" />
          <div className="va-story-rule va-story-rule-short" />
          <div className="va-story-tags"><span>Experience</span><span>Context</span><span>Evidence</span></div>
        </div>
        <div className="va-story-note"><span className="va-note-dot" /> Independent perspectives</div>
      </div>
      <div className="va-brand-principles">
        <span>More than a rating</span><span>Built around experience</span>
      </div>
    </aside>
  );
}

export default function ConsumerAuth({ mode }: { mode: AuthMode }) {
  const [searchParams] = useSearchParams();
  const hasResetToken = Boolean(searchParams.get('token'));
  const [contactMethod, setContactMethod] = useState<ContactMethod>('email');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpMode, setOtpMode] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const isLogin = mode === 'login';
  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';
  const heading = isLogin ? 'Welcome back' : isSignup ? 'Create your account' : isForgot ? 'Reset your password' : 'Choose a new password';
  const description = isLogin
    ? 'Sign in to share and compare customer experiences.'
    : isSignup
      ? 'Join a community making better-informed choices.'
      : isForgot
        ? 'Enter the email or mobile number associated with your account.'
        : 'Create a new password for your VERITY account.';

  function showUnavailableMessage(message: string, kind: Notice['kind'] = 'error') {
    setNotice({ kind, message });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    if (isLogin && otpMode && !otpRequested) {
      setOtpRequested(true);
      showUnavailableMessage('Preview only: OTP delivery is not connected. No code was sent, and no sign-in took place.', 'info');
      return;
    }

    if (isLogin && otpMode) {
      showUnavailableMessage('OTP verification is not configured. No code was sent, and no sign-in took place.');
      return;
    }

    if (isSignup) {
      showUnavailableMessage(`Account creation and ${contactMethod === 'email' ? 'email' : 'mobile'} verification are not configured. No account was created and no message was sent.`);
      return;
    }

    if (isForgot) {
      showUnavailableMessage('Password reset is not configured. No email or text message was sent.');
      return;
    }

    if (isReset) {
      if (password !== confirmPassword) {
        showUnavailableMessage('Those passwords do not match. Check both fields and try again.');
        return;
      }
      showUnavailableMessage(hasResetToken
        ? 'Password reset is not configured. Your password has not been changed.'
        : 'No reset token is available in this preview. Your password has not been changed.');
      return;
    }

    showUnavailableMessage('Sign-in is not configured in this preview. Your credentials were not sent and no account was accessed.');
  }

  function handleGoogleClick() {
    showUnavailableMessage('Google sign-in is not configured in this preview. No external sign-in was started.', 'info');
  }

  function handleContactMethodChange(method: ContactMethod) {
    setContactMethod(method);
    setContact('');
    setNotice(null);
    setOtpRequested(false);
  }

  return (
    <>
      <header className="va-auth-header">
        <Link to="/" className="va-auth-logo" aria-label="VERITY home">
          <span className="va-auth-logo-mark" aria-hidden="true">V</span>
          <span>VERITY</span>
        </Link>
        <nav aria-label="Account navigation">
          <Link to="/for-businesses">For businesses <ArrowRight size={14} aria-hidden="true" /></Link>
          <Link to="/" className="va-back-home">Back to home</Link>
        </nav>
      </header>
      <main className="va-auth-page">
        <div className="va-auth-shell">
          <section className="va-auth-form-panel" aria-labelledby="va-auth-heading">
            <div className="va-auth-content">
              <p className="va-eyebrow">VERITY · CONSUMER ACCOUNT</p>
              <h1 id="va-auth-heading">{heading}</h1>
              <p className="va-auth-description">{description}</p>
              <p className="va-mobile-promise">Real experiences. Clearer decisions.</p>

              {isReset && (
                <StatusNotice notice={{
                  kind: 'info',
                  message: hasResetToken
                    ? 'This reset form is a preview. Password changes are not connected.'
                    : 'No reset link can be issued in this preview. This form will not change a password.',
                }} />
              )}

              <form className="va-auth-form" onSubmit={handleSubmit}>
                {(isLogin || isSignup || isForgot) && (
                  <>
                    {isSignup && (
                      <div className="va-field">
                        <label htmlFor="va-full-name">Full name</label>
                        <input id="va-full-name" name="name" type="text" autoComplete="name" minLength={2} required placeholder="Your name" />
                      </div>
                    )}
                    <ContactField
                      method={contactMethod}
                      onMethodChange={handleContactMethodChange}
                      value={contact}
                      onChange={setContact}
                      autoComplete={isLogin ? 'username' : 'email'}
                    />
                  </>
                )}

                {isLogin && !otpMode && (
                  <>
                    <PasswordField id="va-password" label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
                    <div className="va-auth-options">
                      <Link to="/forgot-password">Forgot password?</Link>
                    </div>
                  </>
                )}

                {isLogin && otpMode && otpRequested && (
                  <div className="va-field va-otp-preview">
                    <label htmlFor="va-otp">6-digit verification code</label>
                    <input
                      id="va-otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={otp}
                      onChange={event => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                      required
                      placeholder="Enter code"
                    />
                    <p>Preview only: no code has been sent or can be verified here.</p>
                    <button className="va-resend-unavailable" type="button" disabled>
                      Resend unavailable <span>No code was sent</span>
                    </button>
                  </div>
                )}

                {isSignup && (
                  <>
                    <PasswordField id="va-signup-password" label="Create a password" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} strength />
                    <label className="va-consent">
                      <input type="checkbox" checked={termsAccepted} onChange={event => setTermsAccepted(event.target.checked)} required />
                      <span>I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>.</span>
                    </label>
                  </>
                )}

                {isReset && (
                  <>
                    <PasswordField id="va-reset-password" label="New password" value={password} onChange={setPassword} autoComplete="new-password" minLength={8} strength />
                    <PasswordField id="va-confirm-password" label="Confirm new password" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" minLength={8} />
                  </>
                )}

                <StatusNotice notice={notice} />

                <button className="va-primary-button" type="submit">
                  {isLogin ? otpMode ? otpRequested ? 'Verify code' : 'Continue with a code' : 'Sign in' : isSignup ? 'Create account' : isForgot ? 'Request reset instructions' : 'Reset password'}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </form>

              {(isLogin || isSignup) && (
                <>
                  <div className="va-divider"><span>or</span></div>
                  <GoogleButton onClick={handleGoogleClick} />
                </>
              )}

              {isLogin && (
                <button
                  className="va-switch-method"
                  type="button"
                  onClick={() => {
                    setOtpMode(current => !current);
                    setOtpRequested(false);
                    setOtp('');
                    setNotice(null);
                  }}
                >
                  {otpMode ? 'Sign in with a password instead' : 'Sign in with a one-time code'}
                </button>
              )}

              {isLogin && <p className="va-account-switch">New to VERITY? <Link to="/signup">Create an account</Link></p>}
              {isSignup && <p className="va-account-switch">Already have an account? <Link to="/login">Sign in</Link></p>}
              {isForgot && <Link className="va-return-link" to="/login">Back to sign in</Link>}
              {isReset && <Link className="va-return-link" to="/forgot-password">Back to password help</Link>}
            </div>
          </section>
          <BrandPanel />
        </div>
        <p className="va-auth-legal">VERITY helps you make informed choices through transparent customer experiences.</p>
      </main>
    </>
  );
}
