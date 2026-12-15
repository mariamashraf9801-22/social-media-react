import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiDelete, apiPut } from '../api';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../context/ToastContext';
import { getId, timeAgo } from '../utils';
import Avatar from './Avatar';
import Modal from './Modal';
import { CommentIcon, EditIcon, MoreIcon, TrashIcon } from './Icons';

export default function PostCard({ post, onChange, onDelete, detail = false }) {
  const { user } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const postId = getId(post);
  const authorId = typeof post.user === 'string' ? post.user : getId(post.user);
  const author = typeof post.user === 'string'
    ? (authorId === user?._id ? user : { _id: authorId, name: 'User' })
    : (post.user || {});
  const isOwner = authorId === user?._id;

  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editBody, setEditBody] = useState(post.body || '');

  async function submitEdit(event) {
    event.preventDefault();
    if (!editBody.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await apiPut(`/posts/${postId}`, { body: editBody.trim() });
      onChange?.(res.data.post);
      setEditing(false);
      notify('Post updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitDelete() {
    setBusy(true);
    setError('');
    try {
      await apiDelete(`/posts/${postId}`);
      setDeleting(false);
      onDelete?.(postId);
      notify('Post deleted');
      if (detail) navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card post-card">
      <div className="post-head">
        <Avatar src={author.photo} name={author.name || ''} size={48} />
        <div className="post-head-text">
          <Link to={`/posts/${postId}`} className="post-author">{author.name || 'Unknown user'}</Link>
          <div className="post-subline">
            <span>@{author.username || 'user'}</span>
            <span className="dot">·</span>
            <span>{timeAgo(post.createdAt)}</span>
          </div>
        </div>
        {isOwner && (
          <div className="post-menu-wrap">
            <button type="button" className="icon-btn" onClick={() => setMenuOpen((open) => !open)} aria-label="Post options">
              <MoreIcon />
            </button>
            {menuOpen && (
              <div className="dropdown post-options">
                <button type="button" onClick={() => { setEditBody(post.body || ''); setEditing(true); setMenuOpen(false); }}>
                  <EditIcon /> Edit post
                </button>
                <button type="button" className="danger" onClick={() => { setDeleting(true); setMenuOpen(false); }}>
                  <TrashIcon /> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.body && <Link to={`/posts/${postId}`} className="post-text">{post.body}</Link>}
      {post.image && (
        <Link to={`/posts/${postId}`} className="post-image-link">
          <img className="post-image" src={post.image} alt="Post attachment" loading="lazy" />
        </Link>
      )}

      {post.sharedPost && (
        <Link to={`/posts/${getId(post.sharedPost)}`} className="shared-post">
          <div className="shared-head">
            <Avatar src={post.sharedPost.user?.photo} name={post.sharedPost.user?.name || ''} size={30} />
            <div>
              <strong>{post.sharedPost.user?.name || 'Unknown user'}</strong>
              <small>@{post.sharedPost.user?.username || 'user'}</small>
            </div>
          </div>
          {post.sharedPost.body && <p>{post.sharedPost.body}</p>}
          {post.sharedPost.image && <img src={post.sharedPost.image} alt="Shared post attachment" loading="lazy" />}
        </Link>
      )}

      <div className="post-stats">
        <span>{post.commentsCount ?? 0} {(post.commentsCount ?? 0) === 1 ? 'comment' : 'comments'}</span>
      </div>

      {!detail && post.topComment && (
        <Link to={`/posts/${postId}#comments`} className="top-comment">
          <Avatar src={post.topComment.commentCreator?.photo} name={post.topComment.commentCreator?.name || ''} size={30} />
          <span><strong>{post.topComment.commentCreator?.name}</strong> {post.topComment.content}</span>
        </Link>
      )}

      <div className="post-actions">
        <Link to={`/posts/${postId}#comments`} className="post-action">
          <CommentIcon size={19} /> Comments
        </Link>
      </div>

      {editing && (
        <Modal title="Edit post" onClose={() => setEditing(false)}>
          <form onSubmit={submitEdit}>
            <textarea
              className="field textarea"
              rows={5}
              value={editBody}
              onChange={(event) => setEditBody(event.target.value)}
              placeholder="What do you want to say?"
              autoFocus
            />
            {error && <p className="form-error">{error}</p>}
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={busy || !editBody.trim()}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete post" onClose={() => setDeleting(false)} size="small">
          <p>Are you sure you want to delete this post? This action cannot be undone.</p>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={() => setDeleting(false)}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={submitDelete} disabled={busy}>
              {busy ? 'Deleting…' : 'Delete post'}
            </button>
          </div>
        </Modal>
      )}
    </article>
  );
}
