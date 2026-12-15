import { useEffect, useState } from 'react';
import { apiGet, apiPatch } from '../api';
import { useAuth } from '../auth/AuthContext';
import Avatar from '../components/Avatar';
import { LockIcon } from '../components/Icons';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils';

export default function Profile() {
  const { user, updateUser, updateToken } = useAuth();
  const notify = useToast();

  const [passwordForm, setPasswordForm] = useState({ password: '', newPassword: '', confirm: '' });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    apiGet('/users/profile-data')
      .then((res) => { if (res.data?.user) updateUser(res.data.user); })
      .catch(() => {});
  }, []);

  async function changePassword(event) {
    event.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirm) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setPasswordBusy(true);
    setPasswordError('');
    try {
      const res = await apiPatch('/users/change-password', {
        password: passwordForm.password,
        newPassword: passwordForm.newPassword,
      });
      if (res.data?.token) updateToken(res.data.token);
      setPasswordForm({ password: '', newPassword: '', confirm: '' });
      notify('Password changed');
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="container detail-page profile-page">
      <div className="card profile-header">
        <div className="profile-cover" />
        <div className="profile-header-body">
          <Avatar className="profile-avatar" src={user?.photo} name={user?.name || ''} size={104} />
          <div className="profile-identity">
            <h1>{user?.name}</h1>
            <p className="muted">@{user?.username} · {user?.email}</p>
            <div className="profile-facts">
              {user?.gender && <span className="pill">{user.gender}</span>}
              {user?.dateOfBirth && <span className="pill">Born {formatDate(user.dateOfBirth)}</span>}
            </div>
          </div>
        </div>
      </div>

      <section className="card password-card">
        <div className="password-head">
          <span className="password-icon"><LockIcon size={22} /></span>
          <div>
            <h2>Change your password</h2>
            <p className="muted">Choose a new password for your account.</p>
          </div>
        </div>
        <form className="password-form" onSubmit={changePassword}>
          {passwordError && <div className="form-error form-error-banner">{passwordError}</div>}
          <label className="field-group">
            <span>Current password</span>
            <input className="field" type="password" autoComplete="current-password" value={passwordForm.password}
              onChange={(event) => setPasswordForm((current) => ({ ...current, password: event.target.value }))} required />
          </label>
          <label className="field-group">
            <span>New password</span>
            <input className="field" type="password" autoComplete="new-password" value={passwordForm.newPassword}
              onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))} required />
          </label>
          <label className="field-group">
            <span>Confirm new password</span>
            <input className="field" type="password" autoComplete="new-password" value={passwordForm.confirm}
              onChange={(event) => setPasswordForm((current) => ({ ...current, confirm: event.target.value }))} required />
          </label>
          <button type="submit" className="btn btn-primary" disabled={passwordBusy}>
            {passwordBusy ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </section>
    </div>
  );
}
