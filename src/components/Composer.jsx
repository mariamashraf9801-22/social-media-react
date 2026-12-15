import { useState } from 'react';
import { apiPost } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

export default function Composer({ onCreated }) {
  const { user } = useAuth();
  const notify = useToast();
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await apiPost('/posts', { body: body.trim() });
      setBody('');
      onCreated?.();
      notify('Post published');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-top">
        <Avatar src={user?.photo} name={user?.name || ''} size={46} />
        <textarea
          className="composer-input"
          rows={2}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Share something..."
          aria-label="Post content"
        />
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="composer-actions">
        <button type="submit" className="btn btn-primary" disabled={busy || !body.trim()}>
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}
