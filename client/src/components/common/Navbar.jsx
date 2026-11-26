import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { user, business, isAuthenticated, isOwner, logout } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg bb-navbar sticky-top">
      <div className="container">
        {/* Brand */}
        <Link className="bb-navbar-brand" to={isOwner ? '/owner/dashboard' : '/'}>
          <div className="logo-icon">
            <i className="bi bi-cake2"></i>
          </div>
          <span>Batch<span style={{ color: 'var(--bb-orange)' }}>Bite</span></span>
        </Link>

        {/* Mobile toggle */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#bbNavbarNav"
          aria-controls="bbNavbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Nav Links */}
        <div className="collapse navbar-collapse" id="bbNavbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
            {!isOwner && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/">
                    Home
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/menu">
                    Browse Batches & Menu
                  </NavLink>
                </li>
                {isAuthenticated && (
                  <li className="nav-item">
                    <NavLink className="nav-link bb-nav-link" to="/my-orders">
                      <i className="bi bi-bag-check me-1"></i> My Pre-Orders
                    </NavLink>
                  </li>
                )}
              </>
            )}

            {isOwner && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/owner/dashboard">
                    <i className="bi bi-speedometer2 me-1"></i> Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/owner/batches">
                    <i className="bi bi-calendar3 me-1"></i> Manage Batches
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/owner/products">
                    <i className="bi bi-box me-1"></i> Food Products
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/owner/orders">
                    <i className="bi bi-receipt me-1"></i> Customer Orders
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link bb-nav-link" to="/owner/prep-report">
                    <i className="bi bi-clipboard2-check me-1"></i> Prep Sheet
                  </NavLink>
                </li>
              </>
            )}
          </ul>

          {/* Right Action Items */}
          <div className="d-flex align-items-center gap-2">
            {/* Cart trigger (for customer mode) */}
            {!isOwner && (
              <button
                className="btn btn-outline-dark position-relative rounded-pill px-3 py-2 d-flex align-items-center gap-2 border-secondary-subtle"
                onClick={() => setIsCartOpen(true)}
                title="View Pre-Order Cart"
              >
                <i className="bi bi-basket2-fill text-warning" style={{ fontSize: '1.1rem' }}></i>
                <span className="fw-semibold d-none d-sm-inline">Cart</span>
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {isAuthenticated ? (
              <div className="dropdown">
                <button
                  className="btn btn-light dropdown-toggle d-flex align-items-center gap-2 rounded-pill px-3 py-1 border"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <img
                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=1B4332&color=fff`}
                    alt={user.name}
                    className="rounded-circle"
                    style={{ width: '28px', height: '28px', objectFit: 'cover' }}
                  />
                  <span className="fw-semibold text-truncate" style={{ maxWidth: '120px' }}>
                    {user.name}
                  </span>
                  <span className={`badge ${isOwner ? 'bg-success' : 'bg-warning text-dark'} rounded-pill ms-1`} style={{ fontSize: '0.68rem' }}>
                    {isOwner ? 'Kitchen Owner' : 'Customer'}
                  </span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-2" style={{ borderRadius: '12px' }}>
                  <li className="px-3 py-2 text-muted small border-bottom mb-1">
                    Signed in as<br />
                    <strong className="text-dark">{user.email}</strong>
                    {business && (
                      <div className="text-success small mt-1">
                        <i className="bi bi-shop me-1"></i>{business.businessName}
                      </div>
                    )}
                  </li>
                  {isOwner ? (
                    <>
                      <li>
                        <Link className="dropdown-item rounded-2 py-2" to="/owner/dashboard">
                          <i className="bi bi-speedometer2 me-2 text-primary"></i> Owner Dashboard
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item rounded-2 py-2" to="/owner/profile">
                          <i className="bi bi-gear me-2 text-secondary"></i> Business Settings
                        </Link>
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <Link className="dropdown-item rounded-2 py-2" to="/my-orders">
                          <i className="bi bi-bag-check me-2 text-success"></i> My Orders
                        </Link>
                      </li>
                    </>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger rounded-2 py-2" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i> Log Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="btn btn-outline-secondary rounded-pill px-3 py-2 fw-semibold">
                  Log In
                </Link>
                <Link to="/register" className="btn btn-bb-orange rounded-pill px-3 py-2">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
