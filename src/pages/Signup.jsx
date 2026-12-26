import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function meetsPasswordPolicy(password) {
  return password.length >= 10 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function Signup() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const { configured, signUp } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError(''); setNotice('');
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) return setError('Enter your full name.');
    if (!trimmedEmail) return setError('Enter your email address.');
    if (!isValidEmail(trimmedEmail)) return setError('Enter a valid email address, such as you@example.com.');
    if (!meetsPasswordPolicy(password)) return setError('Use at least 10 characters, including an uppercase letter, a lowercase letter and a number.');
    if (!confirmPassword) return setError('Confirm your password.');
    if (password !== confirmPassword) return setError('Those passwords do not match.');
    if (!acceptedTerms) return setError('Please accept the terms to create your account.');
    if (!configured) return setError('Account creation is unavailable because Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then restart npm run dev.');
    setBusy(true);
    try {
      const { data, error: authError } = await signUp({ fullName: trimmedName, email: trimmedEmail, password });
      if (authError) throw authError;
      setPassword(''); setConfirmPassword('');
      if (data.session) navigate('/onboarding', { replace: true });
      else setNotice('Check your email for a confirmation link. Your account will open to style onboarding after verification.');
    } catch (issue) { setError(issue.message || 'We could not create your account. Please try again.'); }
    finally { setBusy(false); }
  }

  return <AuthLayout eyebrow="A FRESH PAGE, A FRESH FIT" title={<>Make it <em>yours.</em></>} description="Create your private closet and start building a style story that belongs to you." collection={undefined}>
    {!configured && <div className="login-demo-notice" role="status"><Sparkles size={15} /><p>Connect Supabase to create accounts. No personal information is prefilled or saved until you register.</p></div>}
    <form className="login-form" onSubmit={submit} noValidate>
      <label>Full name<input autoComplete="name" maxLength="80" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your name" /></label>
      <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
      <label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength="10" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="10+ characters, upper/lowercase and number" /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
      <label>Confirm password<div className="password-field"><input type={showConfirm ? 'text' : 'password'} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" /><button type="button" className="password-toggle" onClick={() => setShowConfirm((visible) => !visible)} aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}>{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
      <label className="remember-option terms-option"><input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} /> I agree to the terms and privacy notice.</label>
      {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="auth-success" role="status">{notice}</p>}
      <button className="button button-wine login-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <ArrowRight size={16} /></button>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
  </AuthLayout>;
}