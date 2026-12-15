import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiDelete, apiGet, apiPost, apiPut } from '../api';
import { useAuth } from '../auth/AuthContext';
import Avatar from '../components/Avatar';
import { ArrowLeft, ChevronLeft, ChevronRight, EditIcon, TrashIcon } from '../components/Icons';
import PostCard from '../components/PostCard';
import { useToast } from '../context/ToastContext';
import { getId, timeAgo } from '../utils';

function CommentItem({ comment, postId, postOwnerId, onChange, onDelete }) {
  const { user } = useAuth();
  const notify = useToast();
  const commentId = getId(comment);
  const isOwner = getId(comment.commentCreator) === user?._id;
  const canDelete = isOwner || postOwnerId === user?._id;

  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function saveEdit(event) {
    event.preventDefault();
    if (!editContent.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await apiPut(`/posts/${postId}/comments/${commentId}`, { content: editContent.trim() });
      onChange?.(res.data.comment);
      setEditing(false);
      notify('Comment updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeComment() {
    setBusy(true);
    setError('');
    try {
      await apiDelete(`/posts/${postId}/comments/${commentId}`);
      onDelete?.(commentId);
      notify('Comment deleted');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="comment">
      <Avatar src={comment.commentCreator?.photo} name={comment.commentCreator?.name || ''} size={40} />
      <div className="comment-content">
        <div className="comment-bubble">
          <div className="comment-meta">
            <strong>{comment.commentCreator?.name || 'Unknown user'}</strong>
            <span>@{comment.commentCreator?.username || 'user'} · {timeAgo(comment.createdAt)}</span>
          </div>
          {editing ? (
            <form onSubmit={saveEdit} className="comment-edit-form">
              <textarea className="field textarea" rows={3} value={editContent} onChange={(e) => setEditContent(e.target.value)} autoFocus />
              <div className="comment-edit-actions">
                <button type="button" className="btn btn-quiet" onClick={() => { setEditing(false); setEditContent(comment.content || ''); }}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !editContent.trim()}>Save</button>
              </div>
            </form>
          ) : (
            <p className="comment-text">{comment.content}</p>
          )}
          {comment.image && <img className="comment-image" src={comment.image} alt="Comment attachment" loading="lazy" />}
        </div>

        <div className="comment-actions">
          {isOwner && !editing && (
            <button type="button" className="text-action" onClick={() => setEditing(true)}><EditIcon size={15} /> Edit</button>
          )}
          {canDelete && (
            <button type="button" className="text-action danger-text" onClick={removeComment} disabled={busy}>
              <TrashIcon size={15} /> Delete
            </button>
          )}
        </div>
        {error && <p className="form-error small-error">{error}</p>}
      </div>
    </div>
  );
}

export default function PostDetails() {
  const { postId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      apiGet(`/posts/${postId}`),
      apiGet(`/posts/${postId}/comments?page=${page}&limit=10`),
    ])
      .then(([postRes, commentsRes]) => {
        if (!active) return;
        setPost(postRes.data?.post || null);
        setComments(commentsRes.data?.comments || []);
        setMeta(commentsRes.meta?.pagination || null);
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [postId, page]);

  async function submitComment(event) {
    event.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      const res = await apiPost(`/posts/${postId}/comments`, { content: content.trim() });
      setComments((current) => [res.data.comment, ...current]);
      setContent('');
      setPost((current) => current ? { ...current, commentsCount: (current.commentsCount || 0) + 1 } : current);
      notify('Comment added');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setPosting(false);
    }
  }

  const numberOfPages = meta?.numberOfPages || 0;
  const postOwnerId = getId(post?.user) || (typeof post?.user === 'string' ? post.user : null);

  return (
    <div className="container detail-page">
      <button type="button" className="btn btn-quiet back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={17} /> Back
      </button>

      {loading && <div className="card state-card"><span className="spinner" /> Loading post…</div>}
      {!loading && error && <div className="card state-card error-state">{error}</div>}
      {!loading && !error && !post && <div className="card state-card"><h3>Post not found</h3><p>It may have been deleted.</p></div>}

      {!loading && !error && post && (
        <>
          <PostCard post={post} detail onChange={setPost} onDelete={() => navigate('/')} />

          <section className="card comments-section" id="comments">
            <div className="comments-title">
              <h2>Comments <span className="count-pill">{comments.length}</span></h2>
            </div>

            <form className="comment-composer" onSubmit={submitComment}>
              <Avatar src={user?.photo} name={user?.name || ''} size={42} />
              <div className="comment-composer-main">
                <textarea
                  className="field textarea"
                  rows={3}
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Write a comment..."
                  aria-label="Write a comment"
                />
                <div className="comment-composer-actions">
                  <button type="submit" className="btn btn-primary" disabled={posting || !content.trim()}>
                    {posting ? 'Posting…' : 'Post comment'}
                  </button>
                </div>
              </div>
            </form>

            <div className="comments-list">
              {comments.length === 0 && <p className="muted empty-comments">No comments yet. Start the conversation!</p>}
              {comments.map((comment) => (
                <CommentItem
                  key={getId(comment)}
                  comment={comment}
                  postId={postId}
                  postOwnerId={postOwnerId}
                  onChange={(updated) => setComments((current) => current.map((item) => (getId(item) === getId(updated) ? updated : item)))}
                  onDelete={(id) => {
                    setComments((current) => current.filter((item) => getId(item) !== id));
                    setPost((current) => current ? { ...current, commentsCount: Math.max(0, (current.commentsCount || 1) - 1) } : current);
                  }}
                />
              ))}
            </div>

            {numberOfPages > 1 && (
              <div className="pagination">
                <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                  <ChevronLeft size={16} /> Previous
                </button>
                <span>Page {meta?.currentPage || page} of {numberOfPages}</span>
                <button type="button" className="btn btn-outline" disabled={page >= numberOfPages} onClick={() => setPage((value) => value + 1)}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </section>

        </>
      )}
    </div>
  );
}
