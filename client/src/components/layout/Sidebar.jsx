import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, Clock, FileText,
  Ticket, CalendarOff, BarChart3, LogOut, X
} from 'lucide-react';
import useAuthStore from '../../store/authStore';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/dashboard', roles: ['intern', 'admin'] },
  { label: 'My Tasks', icon: CheckSquare, to: '/tasks', roles: ['intern', 'admin'] },
  { label: 'Attendance', icon: Clock, to: '/attendance', roles: ['intern', 'admin'] },
  { label: 'Daily Report', icon: FileText, to: '/reports', roles: ['intern', 'admin'] },
  { label: 'Tickets', icon: Ticket, to: '/tickets', roles: ['intern', 'admin'] },
  { label: 'Leave', icon: CalendarOff, to: '/leave', roles: ['intern', 'admin'] },
];

const adminItems = [
  { label: 'Admin Dashboard', icon: BarChart3, to: '/admin', roles: ['admin'] },
];

const getInitials = (name = '') =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="modal-overlay"
          style={{ zIndex: 99, display: 'block', padding: 0 }}
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">IH</div>
          <div className="sidebar-logo-text">
            <h2>InnovateHive</h2>
            <p>Employee Portal</p>
          </div>
          <button
            onClick={onClose}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'none' }}
            className="close-sidebar-btn"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Workspace</div>
          {navItems.map((item) => (
            item.roles.includes(user?.role) && (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon className="nav-icon" />
                {item.label}
              </NavLink>
            )
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="sidebar-section-label">Admin</div>
              {adminItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <item.icon className="nav-icon" />
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="user-card" onClick={handleLogout} title="Logout">
            <div className="avatar">
              {getInitials(user?.name)}
            </div>
            <div className="user-info">
              <h4>{user?.name}</h4>
              <p style={{ textTransform: 'capitalize' }}>{user?.role}</p>
            </div>
            <LogOut size={14} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
