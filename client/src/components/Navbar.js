import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, logout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">Red Team Automation</Link>
      </div>
      
      <div className="navbar-links">
        <Link 
          to="/dashboard" 
          className={location.pathname === '/dashboard' ? 'active' : ''}
        >
          Dashboard
        </Link>
        <Link 
          to="/targets" 
          className={location.pathname === '/targets' ? 'active' : ''}
        >
          Targets
        </Link>
        <Link 
          to="/scans" 
          className={location.pathname === '/scans' ? 'active' : ''}
        >
          Scans
        </Link>
        <Link 
          to="/exploits" 
          className={location.pathname === '/exploits' ? 'active' : ''}
        >
          Exploits
        </Link>
        <Link 
          to="/reports" 
          className={location.pathname === '/reports' ? 'active' : ''}
        >
          Reports
        </Link>
      </div>
      
      <div className="navbar-user">
        <span className="user-info">{user.username} ({user.role})</span>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
