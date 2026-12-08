import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation bar for MediSlot with brand identity, route links,
 * and conditional logout control when authenticated.
 */
function NavBar() {
  const { token, user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { to: '/', label: 'Home / Login' },
    { to: '/book', label: 'Book Appointment' },
    { to: '/my-appointments', label: 'My Appointments' },
    { to: '/doctor', label: 'Doctor Panel' },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" aria-label="MediSlot Home">
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect
                x="3"
                y="4"
                width="18"
                height="17"
                rx="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M8 2v4M16 2v4M12 10v6M9 13h6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-name">MediSlot</span>
            <span className="brand-subtitle">Clinic Portal</span>
          </span>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-link${isActive ? ' nav-link-active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {token && (
          <div className="navbar-auth">
            <span className="auth-badge">
              {user?.name || user?.email || 'Signed in'}
              {role ? ` (${role})` : ''}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-logout"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
