import { useEffect, useState } from 'react';
import { apiGet } from '../api';
import Composer from '../components/Composer';
import { ChevronLeft, ChevronRight } from '../components/Icons';
import PostCard from '../components/PostCard';
import { getId } from '../utils';

export default function Home() {
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    apiGet(`/posts?page=${page}&limit=10`)
      .then((res) => {
        if (!active) return;
        setPosts(res.data?.posts || []);
        setMeta(res.meta?.pagination || null);
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, refresh]);

  const numberOfPages = meta?.numberOfPages || 0;

  function patchPost(updated) {
    setPosts((current) => current.map((post) => (getId(post) === getId(updated) ? updated : post)));
  }

  function removePost(id) {
    setPosts((current) => current.filter((post) => getId(post) !== id));
  }

  return (
    <div className="container feed-column">
      <Composer onCreated={() => { setPage(1); setRefresh((value) => value + 1); }} />

      {loading && (
        <div className="card state-card"><span className="spinner" /> Loading posts…</div>
      )}
      {!loading && error && (
        <div className="card state-card error-state">
          <span>{error}</span>
          <button type="button" className="btn btn-outline" onClick={() => setPage((value) => value + 1)}>Try again</button>
        </div>
      )}
      {!loading && !error && posts.length === 0 && (
        <div className="card state-card">
          <h3>Nothing here yet</h3>
          <p>Be the first to share something in this feed.</p>
        </div>
      )}

      {!loading && !error && posts.map((post) => (
        <PostCard key={getId(post)} post={post} onChange={patchPost} onDelete={removePost} />
      ))}

      {!loading && !error && numberOfPages > 1 && (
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
    </div>
  );
}
