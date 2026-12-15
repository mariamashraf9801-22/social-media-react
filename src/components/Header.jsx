import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import Avatar from './Avatar';
import { HomeIcon, UserIcon, LogoutIcon } from './Icons';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    function close(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  function signOut() {
    logout();
    navigate('/signin');
  }

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/" className="brand" aria-label="Route Social home">
          <span className="brand-mark">R</span>
          <span className="brand-name">Route<span>Social</span></span>
        </Link>

        <nav className="topbar-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `topbar-link ${isActive ? 'active' : ''}`}>
            <HomeIcon size={21} /><span>Home</span>
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `topbar-link ${isActive ? 'active' : ''}`}>
            <UserIcon size={21} /><span>Profile</span>
          </NavLink>
        </nav>

        <div className="user-menu" ref={menuRef}>
          <button type="button" className="user-menu-trigger" onClick={() => setMenuOpen((open) => !open)}>
            <Avatar src={user?.photo} name={user?.name || ''} size={34} />
            <span className="user-menu-name">{user?.name?.split(' ')[0] || 'Me'}</span>
          </button>
          {menuOpen && (
            <div className="dropdown">
              <div className="dropdown-head">
                <Avatar src={user?.photo} name={user?.name || ''} size={42} />
                <div>
                  <strong>{user?.name}</strong>
                  <small>@{user?.username}</small>
                </div>
              </div>
              <button type="button" onClick={() => navigate('/profile')}>
                <UserIcon size={17} /> View profile
              </button>
              <button type="button" className="danger" onClick={signOut}>
                <LogoutIcon size={17} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
