import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand">
          Swift<span>Parcel</span>
        </Link>

        {token ? (
          <>
            <nav className="nav-links">
              <Link to="/book" className="nav-link">
                Book Parcel
              </Link>
              <Link to="/my-parcels" className="nav-link">
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="nav-link">
                  Agent Panel
                </Link>
              )}
            </nav>

            <div className="nav-user">
              <span className="user-badge">
                {customer?.name || 'User'}
                <span className="role-tag">{role}</span>
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </>
        ) : (
          location.pathname !== '/' && (
            <Link to="/" className="nav-link">
              Login
            </Link>
          )
        )}
      </div>
    </header>
  );
}
