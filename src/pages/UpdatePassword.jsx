import { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function UpdatePassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault(); setError('');
    if (password.length < 10 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) return setError('Use at least 10 characters, including uppercase, lowercase and a number.');
    if (password !== confirmPassword) return setError('Those passwords do not match.');
    try {
      const { error: updateError } = await updatePassword(password);
      if (updateError) throw updateError;
      setSuccess(true);
      window.setTimeout(() => navigate('/', { replace: true }), 1200);
    } catch (issue) { setError(issue.message || 'The reset link may have expired. Request a new one and try again.'); }
  }

  return <AuthLayout eyebrow="A FRESH START" title={<>Choose a new <em>password.</em></>} description="Use a strong password you have not used for another account.">
    <form className="login-form" onSubmit={submit}><label>New password<div className="password-field"><input type={visible ? 'text' : 'password'} autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="10+ characters, upper/lowercase and number" /><button className="password-toggle" type="button" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label><label>Confirm new password<input type={visible ? 'text' : 'password'} autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter it one more time" /></label>{error && <p className="form-error" role="alert">{error}</p>}{success && <p className="auth-success" role="status">Password updated. Taking you back to FitCheck…</p>}<button className="button button-wine login-submit">Update password <ArrowRight size={16} /></button></form><p className="auth-switch"><Link to="/login">Back to log in</Link></p>
  </AuthLayout>;
}