import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { configured, googleAuthEnabled, signIn, signInWithGoogle } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError(''); setBusy(true);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) { setBusy(false); return setError('Enter your email address.'); }
    if (!isValidEmail(trimmedEmail)) { setBusy(false); return setError('Enter a valid email address, such as you@example.com.'); }
    if (!password) { setBusy(false); return setError('Enter your password.'); }
    if (!configured) {
      setBusy(false);
      return setError('Sign-in is unavailable because Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then restart npm run dev.');
    }
    try {
      const { error: authError } = await signIn({ email: trimmedEmail, password, rememberMe });
      if (authError) throw authError;
      setPassword('');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (issue) { setError(issue.message || 'We could not sign you in. Check your details and try again.'); }
    finally { setBusy(false); }
  }

  async function googleLogin() {
    setError('');
    try {
      const { error: authError } = await signInWithGoogle();
      if (authError) throw authError;
    } catch (issue) { setError(issue.message || 'Google sign-in is unavailable.'); }
  }

  return <AuthLayout eyebrow="YOUR STYLE, YOUR STORY" title={<>Welcome <em>back.</em></>} description="Step into your digital closet and pick up where your style left off.">
    {!configured && <div className="login-demo-notice" role="status"><KeyRound size={15} /><p>Connect Supabase to enable secure sign-in. Public fashion edits remain open while authentication is being configured.</p></div>}
    {configured && <div className="login-demo-notice" role="note"><Sparkles size={15} /><p>Secure email sign-in. Passwords are handled by Supabase Auth and never stored by FitCheck.</p></div>}
    <form className="login-form" onSubmit={submit} noValidate>
      <label>Email address<input type="email" autoComplete="username" value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }} placeholder="you@example.com" /></label>
      <label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} placeholder="Your password" /><button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
      <div className="auth-form-options"><label className="remember-option"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-wine login-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Log in'} <ArrowRight size={16} /></button>
    </form>
    {googleAuthEnabled && <><div className="login-divider"><span>OR</span></div><button className="google-login-button" type="button" onClick={googleLogin}><b>G</b> Continue with Google</button></>}
    <p className="auth-switch">New to FitCheck? <Link to="/signup">Create an account</Link></p>
    <p className="login-footnote">Your wardrobe is private to your account. Public fashion edits are available without signing in.</p>
  </AuthLayout>;
}
