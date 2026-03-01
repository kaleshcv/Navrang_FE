import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../store/adminAuthStore';
import '../styles/AdminSidebar.css';

export default function AdminSidebar() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className={`admin-sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <h1>NAVRANG</h1>
        <span className="admin-badge">Admin</span>
        <button
          className="toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          title={isOpen ? 'Collapse' : 'Expand'}
        >
          {isOpen ? '←' : '→'}
        </button>
      </div>

      <nav className="sidebar-nav">
        <Link
          to="/admin/dashboard"
          className={`nav-item ${isActive('/admin/dashboard') ? 'active' : ''}`}
        >
          <span className="icon">📊</span>
          <span className="label">Dashboard</span>
        </Link>

        <Link
          to="/admin/products"
          className={`nav-item ${isActive('/admin/products') ? 'active' : ''}`}
        >
          <span className="icon">🛍️</span>
          <span className="label">Products</span>
        </Link>

        <Link
          to="/admin/stock"
          className={`nav-item ${isActive('/admin/stock') ? 'active' : ''}`}
        >
          <span className="icon">📦</span>
          <span className="label">Stock</span>
        </Link>

        <Link
          to="/admin/orders"
          className={`nav-item ${isActive('/admin/orders') ? 'active' : ''}`}
        >
          <span className="icon">📋</span>
          <span className="label">Orders</span>
        </Link>

        <Link
          to="/admin/users"
          className={`nav-item ${isActive('/admin/users') ? 'active' : ''}`}
        >
          <span className="icon">👥</span>
          <span className="label">Users</span>
        </Link>

        <Link
          to="/admin/analytics"
          className={`nav-item ${isActive('/admin/analytics') ? 'active' : ''}`}
        >
          <span className="icon">📈</span>
          <span className="label">Analytics</span>
        </Link>

        <Link
          to="/admin/carousel"
          className={`nav-item ${isActive('/admin/carousel') ? 'active' : ''}`}
        >
          <span className="icon">📸</span>
          <span className="label">Carousel</span>
        </Link>

        <Link
          to="/admin/hero-images"
          className={`nav-item ${isActive('/admin/hero-images') ? 'active' : ''}`}
        >
          <span className="icon">🖼️</span>
          <span className="label">Hero Images</span>
        </Link>
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{admin?.fullName.charAt(0).toUpperCase()}</div>
          {isOpen && (
            <div className="user-details">
              <p className="user-name">{admin?.fullName}</p>
              <p className="user-email">{admin?.email}</p>
            </div>
          )}
        </div>
        <button className="logout-btn" onClick={handleLogout} title="Logout">
          🚪
        </button>
      </div>
    </aside>
  );
}
