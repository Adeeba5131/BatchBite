import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      if (from) {
        navigate(from, { replace: true });
      } else if (data.user.role === 'owner' || data.user.role === 'admin') {
        navigate('/owner/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to backend server. Please make sure the backend is running on port 5000 (run "npm start" in terminal).');
      } else if (err.response.status === 401) {
        setError('Invalid email or password. If this is your first time, please run "npm run seed" in your terminal to create the demo accounts.');
      } else {
        setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 1-Click quick fill demo logins
  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="py-5" style={{ backgroundColor: 'var(--bb-cream)', minHeight: '85vh' }}>
      <div className="container" style={{ maxWidth: '480px' }}>
        <div className="text-center mb-4">
          <div
            className="rounded-4 mx-auto mb-3 d-flex align-items-center justify-content-center text-white"
            style={{
              width: '56px',
              height: '56px',
              background: 'linear-gradient(135deg, #FF7A00, #E65100)',
              fontSize: '1.8rem',
            }}
          >
            <i className="bi bi-cake2"></i>
          </div>
          <h2 className="fw-extrabold text-dark mb-1">Welcome to BatchBite</h2>
          <p className="text-muted small">
            Sign in to manage your kitchen batches or track your pre-orders.
          </p>
        </div>

        <div className="bb-card p-4 p-sm-5 shadow-sm">
          {error && (
            <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-exclamation-circle-fill"></i>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-bold text-dark">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small fw-bold text-dark mb-0">Password</label>
                <span className="small text-muted" style={{ fontSize: '0.75rem' }}>Min 6 characters</span>
              </div>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-bb-orange w-100 py-2.5 fw-bold rounded-3 shadow-sm"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Quick Demo Logins Section */}
          <div className="mt-4 pt-3 border-top">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-bold text-muted text-uppercase" style={{ letterSpacing: '0.5px' }}>
                <i className="bi bi-lightning-charge-fill text-warning me-1"></i> Quick 1-Click Demo Logins:
              </span>
            </div>

            <div className="d-grid gap-2">
              <button
                type="button"
                className="btn btn-light btn-sm text-start border p-2 rounded-2"
                onClick={() => fillCredentials('owner@sweetcrust.com', 'password123')}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-semibold text-dark small">
                    <i className="bi bi-shop text-success me-1"></i> Kitchen Owner (Sweet Crust Bakery)
                  </span>
                  <span className="badge bg-success-subtle text-success small">Owner</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>owner@sweetcrust.com • password123</div>
              </button>

              <button
                type="button"
                className="btn btn-light btn-sm text-start border p-2 rounded-2"
                onClick={() => fillCredentials('customer@batchbite.com', 'password123')}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-semibold text-dark small">
                    <i className="bi bi-person text-primary me-1"></i> Customer (Alex Rivera)
                  </span>
                  <span className="badge bg-primary-subtle text-primary small">Customer</span>
                </div>
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>customer@batchbite.com • password123</div>
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-4 text-muted small">
          Don't have an account yet?{' '}
          <Link to="/register" className="fw-bold text-decoration-none" style={{ color: 'var(--bb-orange)' }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
