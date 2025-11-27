import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './Navbar.css';

export const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          DMS
        </Link>

        <div className="navbar-menu">
          {user ? (
            <>
              {isAdmin ? (
                <>
                  <Link to="/admin/dashboard">Dashboard</Link>
                  <Link to="/admin/products">Products</Link>
                  <Link to="/admin/orders">Orders</Link>
                </>
              ) : (
                <>
                  <Link to="/customer/dashboard">Dashboard</Link>
                  <Link to="/customer/orders">My Orders</Link>
                  <Link to="/customer/create-order">Create Order</Link>
                </>
              )}
              <span className="navbar-user">Hello, {user.name}</span>
              <button onClick={handleLogout} className="navbar-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

