import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/to-apply" className="brand">JobPrep Tracker</Link>
      {user && (
        <>
          <div className="nav-links">
            <NavLink to="/to-apply">To Apply</NavLink>
            <NavLink to="/applied">Applied</NavLink>
            <NavLink to="/skills">My Skills</NavLink>
          </div>
          <span className="muted">{user.name}</span>
          <button className="btn btn-secondary btn-small" onClick={handleLogout}>
            Log out
          </button>
        </>
      )}
    </nav>
  );
}