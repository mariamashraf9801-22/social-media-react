import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { apiPost } from '../api';
import { useAuth } from '../auth/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { LockIcon, UserIcon } from '../components/Icons';
import { useToast } from '../context/ToastContext';

const initial = { name: '', email: '', dateOfBirth: '', gender: '', password: '', rePassword: '' };

export default function SignUp() {
  const { isAuthenticated, signIn } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (form.password !== form.rePassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await apiPost('/users/signup', form, { auth: false });
      signIn(res.data);
      notify('Account created');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It only takes a minute."
      footer={<>Already have an account? <Link to="/signin">Sign in</Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        {error && <div className="form-error form-error-banner">{error}</div>}
        <label className="field-group">
          <span>Full name</span>
          <div className="input-with-icon">
            <UserIcon size={18} />
            <input className="field" name="name" value={form.name} onChange={change} placeholder="Your full name" required />
          </div>
        </label>
        <label className="field-group">
          <span>Email address</span>
          <div className="input-with-icon">
            <input className="field" name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required />
          </div>
        </label>
        <div className="form-row">
          <label className="field-group">
            <span>Date of birth</span>
            <input className="field" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={change} required />
          </label>
          <label className="field-group">
            <span>Gender</span>
            <select className="field" name="gender" value={form.gender} onChange={change} required>
              <option value="" disabled>Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          <label className="field-group">
            <span>Password</span>
            <div className="input-with-icon">
              <LockIcon size={18} />
              <input className="field" name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} placeholder="At least 6 characters" required />
            </div>
          </label>
          <label className="field-group">
            <span>Confirm password</span>
            <div className="input-with-icon">
              <LockIcon size={18} />
              <input className="field" name="rePassword" type="password" autoComplete="new-password" value={form.rePassword} onChange={change} placeholder="Repeat password" required />
            </div>
          </label>
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
