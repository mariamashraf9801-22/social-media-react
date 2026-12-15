import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiPost } from '../api';
import { useAuth } from '../auth/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { LockIcon, UserIcon } from '../components/Icons';
import { useToast } from '../context/ToastContext';

export default function SignIn() {
  const { isAuthenticated, signIn } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ login: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiPost('/users/signin', form, { auth: false });
      signIn(res.data);
      notify('Welcome back');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to catch up with your feed."
      footer={<>New to Route Social? <Link to="/signup">Create an account</Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        {error && <div className="form-error form-error-banner">{error}</div>}
        <label className="field-group">
          <span>Email or username</span>
          <div className="input-with-icon">
            <UserIcon size={18} />
            <input
              className="field"
              name="login"
              type="text"
              autoComplete="username"
              placeholder="you@example.com"
              value={form.login}
              onChange={change}
              required
            />
          </div>
        </label>
        <label className="field-group">
          <span>Password</span>
          <div className="input-with-icon">
            <LockIcon size={18} />
            <input
              className="field"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={form.password}
              onChange={change}
              required
            />
          </div>
        </label>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}
