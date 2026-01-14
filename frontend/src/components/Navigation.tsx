import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="nav">
      <div className="nav-content">
        <Link to="/" className="nav-brand">
          Resonance
        </Link>
        {user.has_profile && (
          <div className="nav-links">
            <Link to="/discover" className={`nav-link ${isActive('/discover') ? 'active' : ''}`}>
              Discover
            </Link>
            <Link to="/matches" className={`nav-link ${isActive('/matches') ? 'active' : ''}`}>
              Matches
            </Link>
            <Link to="/profile" className={`nav-link ${isActive('/profile') ? 'active' : ''}`}>
              Profile
            </Link>
            <button onClick={logout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
