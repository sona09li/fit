import { useState } from 'react';
import { ArrowRight, MailCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const { configured, sendPasswordReset } = useAuth();

  async function submit(event) {
    event.preventDefault(); setError(''); setSent(false);
    if (!configured) return setError('Supabase authentication is not configured yet.');
    setBusy(true);
    try {
      const { error: resetError } = await sendPasswordReset(email.trim());
      if (resetError) throw resetError;
      setSent(true);
    } catch (issue) { setError(issue.message || 'We could not send a reset link. Please try again.'); }
    finally { setBusy(false); }
  }

  return <AuthLayout eyebrow="BACK TO YOUR CLOSET, SOON" title={<>Reset your <em>password.</em></>} description="Enter the email address on your FitCheck account and we’ll send a secure reset link." collection={undefined}>
    {!configured && <div className="login-demo-notice" role="status"><Sparkles size={15} /><p>Password recovery becomes available once Supabase is configured.</p></div>}
    <form className="login-form" onSubmit={submit}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>{error && <p className="form-error" role="alert">{error}</p>}{sent && <p className="auth-success" role="status"><MailCheck size={16} /> If an account matches that email, a secure reset link is on its way.</p>}<button className="button button-wine login-submit" disabled={!configured || busy}>{busy ? 'Sending…' : 'Send reset link'} <ArrowRight size={16} /></button></form>
    <p className="auth-switch"><Link to="/login">Back to log in</Link></p>
  </AuthLayout>;
}