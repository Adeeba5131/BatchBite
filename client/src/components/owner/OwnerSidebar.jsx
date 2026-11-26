import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const OwnerSidebar = () => {
  const { business } = useAuth();

  return (
    <div className="bb-sidebar d-flex flex-column">
      {/* Business Header */}
      <div className="p-3 mb-3 bg-light rounded-3 border">
        <div className="d-flex align-items-center gap-2 mb-1">
          <i className="bi bi-shop text-warning fs-5"></i>
          <h6 className="m-0 fw-bold text-dark text-truncate" title={business?.businessName}>
            {business?.businessName || 'My Kitchen Studio'}
          </h6>
        </div>
        <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill small">
          <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.45rem' }}></i> Active Kitchen
        </span>
      </div>

      {/* Nav Menu */}
      <nav className="d-flex flex-column gap-1 mb-auto">
        <NavLink
          to="/owner/dashboard"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-grid-1x2"></i>
          <span>Dashboard</span>
        </NavLink>

        <NavLink
          to="/owner/batches"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-calendar3"></i>
          <span>Food Batches</span>
        </NavLink>

        <NavLink
          to="/owner/products"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-cake"></i>
          <span>Food Products</span>
        </NavLink>

        <NavLink
          to="/owner/orders"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-receipt"></i>
          <span>Customer Orders</span>
        </NavLink>

        <NavLink
          to="/owner/prep-report"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-clipboard2-check"></i>
          <span>Prep & Bake Sheet</span>
        </NavLink>

        <NavLink
          to="/owner/analytics"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-graph-up"></i>
          <span>Sales Reports</span>
        </NavLink>

        <NavLink
          to="/owner/profile"
          className={({ isActive }) => `bb-sidebar-link ${isActive ? 'active' : ''}`}
        >
          <i className="bi bi-gear"></i>
          <span>Business Profile</span>
        </NavLink>
      </nav>

      {/* View Customer Storefront */}
      <div className="pt-3 border-top mt-4">
        <Link
          to="/"
          className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-2"
        >
          <i className="bi bi-box-arrow-up-right"></i>
          <span>View Storefront</span>
        </Link>
      </div>
    </div>
  );
};

export default OwnerSidebar;
