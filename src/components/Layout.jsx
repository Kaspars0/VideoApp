import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import AuthModal from './AuthModal';
import UploadModal from './UploadModal';
import { clean } from '../utils';

export default function Layout() {
  const { user, initials, doLogout } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [text, setText] = useState(params.get('query') || '');
  const [showModal, setShowModal] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  // Keep the box in sync with the URL (so it shows the current search query).
  useEffect(() => { setText(params.get('query') || ''); }, [params]);

  const submit = (e) => {
    e.preventDefault();
    const q = clean(text).trim();
    navigate(q ? `/?query=${encodeURIComponent(q)}` : '/');
  };

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="logo">▶ VideoApp</Link>
        <form className="search" onSubmit={submit}>
          <input placeholder="Search" value={text} onChange={(e) => setText(clean(e.target.value))} />
          <button type="submit">🔍</button>
        </form>
        <div className="auth">
          {user ? (
            <>
                <button className="btn small" onClick={() => setShowUpload(true)}>Upload</button>
              <div className="avatar" title={user.username}>{initials}</div>
              <button className="btn small" onClick={doLogout}>Log out</button>
            </>
          ) : (
            <button className="btn small" onClick={() => setShowModal(true)}>Log in / Register</button>
          )}
        </div>
      </header>

      <div className="body">
        <nav className="sidenav">
          <NavLink to="/" end>🏠 Home</NavLink>
          <NavLink to="/?query=">🧭 Explore</NavLink>
        </nav>
        <main className="content"><Outlet /></main>
      </div>

      {showModal && <AuthModal onClose={() => setShowModal(false)} />}
      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}