import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, LogOut, LayoutDashboard, Settings, User, LogIn, UserPlus } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getRoleLabel = (role) => {
    if (role === 'ROLE_RECRUITER') return 'Recruiter';
    if (role === 'ROLE_JOBSEEKER') return 'Jobseeker';
    if (role === 'ROLE_ADMIN') return 'Admin';
    return '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Briefcase size={24} style={{ color: 'var(--accent-primary)' }} />
          <span>JobNexus</span>
        </Link>

        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <LayoutDashboard size={16} />
                  Dashboard
                </span>
              </NavLink>

              {user.role === 'ROLE_RECRUITER' && (
                <NavLink to="/manage-jobs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Settings size={16} />
                    Manage Jobs
                  </span>
                </NavLink>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '0.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                    {user.fullName}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {getRoleLabel(user.role)}
                  </span>
                </div>
                
                <button onClick={handleLogout} className="btn btn-secondary btn-sm" title="Log Out" style={{ display: 'flex', alignItems: 'center', padding: '0.5rem' }}>
                  <LogOut size={16} />
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <LogIn size={16} />
                  Login
                </span>
              </NavLink>
              <NavLink to="/register" className="btn btn-primary btn-sm">
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#fff' }}>
                  <UserPlus size={16} />
                  Sign Up
                </span>
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
