import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'customer';

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Owner specific fields
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('Bakery & Pastries');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name,
        email,
        password,
        role,
        phone,
        address,
        businessName: role === 'owner' ? businessName : undefined,
        businessCategory: role === 'owner' ? businessCategory : undefined,
      };

      const data = await register(payload);

      if (data.user.role === 'owner') {
        navigate('/owner/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to backend server. Please make sure the backend is running on port 5000 (run "npm start" in terminal).');
      } else {
        setError(err.response?.data?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5" style={{ backgroundColor: 'var(--bb-cream)', minHeight: '85vh' }}>
      <div className="container" style={{ maxWidth: '580px' }}>
        <div className="text-center mb-4">
          <h2 className="fw-extrabold text-dark mb-1">Create Your BatchBite Account</h2>
          <p className="text-muted small">
            Join our platform to pre-order fresh artisan food or launch your home food business.
          </p>
        </div>

        <div className="bb-card p-4 p-sm-5 shadow-sm">
          {error && (
            <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
              <i className="bi bi-exclamation-circle-fill"></i>
              <div>{error}</div>
            </div>
          )}

          {/* Role Switcher */}
          <div className="p-1.5 bg-light rounded-3 d-flex gap-1 mb-4 border">
            <button
              type="button"
              className={`btn btn-sm flex-grow-1 rounded-2 fw-bold py-2 ${
                role === 'customer' ? 'btn-white bg-white text-dark shadow-sm' : 'btn-light text-muted'
              }`}
              onClick={() => setRole('customer')}
            >
              <i className="bi bi-person me-1"></i> I'm a Customer
            </button>
            <button
              type="button"
              className={`btn btn-sm flex-grow-1 rounded-2 fw-bold py-2 ${
                role === 'owner' ? 'btn-white bg-white text-dark shadow-sm' : 'btn-light text-muted'
              }`}
              onClick={() => setRole('owner')}
            >
              <i className="bi bi-shop me-1"></i> I'm a Kitchen Owner
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-bold text-dark">
                  {role === 'owner' ? 'Chef / Owner Name *' : 'Your Full Name *'}
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Clara Bennett"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-dark">Email Address *</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="clara@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-dark">Password *</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="•••••••• (min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-dark">Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-bold text-dark">
                  {role === 'owner' ? 'Kitchen Studio / City' : 'Your City / Area'}
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Portland, OR"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              {/* Owner Kitchen Extra Details */}
              {role === 'owner' && (
                <>
                  <div className="col-12 pt-2 border-top mt-3">
                    <span className="small text-muted fw-bold text-uppercase" style={{ letterSpacing: '0.5px' }}>
                      <i className="bi bi-shop me-1 text-warning"></i> Business Information
                    </span>
                  </div>

                  <div className="col-md-7">
                    <label className="form-label small fw-bold text-dark">Business / Kitchen Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Sweet Crust Bakery"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      required={role === 'owner'}
                    />
                  </div>

                  <div className="col-md-5">
                    <label className="form-label small fw-bold text-dark">Cuisine / Food Category</label>
                    <select
                      className="form-select"
                      value={businessCategory}
                      onChange={(e) => setBusinessCategory(e.target.value)}
                    >
                      <option value="Bakery & Pastries">Bakery & Pastries</option>
                      <option value="Homestyle Meals & Tiffins">Homestyle Meals & Tiffins</option>
                      <option value="Artisan Desserts">Artisan Desserts</option>
                      <option value="Gourmet Snacks">Gourmet Snacks</option>
                      <option value="Healthy & Vegan">Healthy & Vegan</option>
                      <option value="Regional Specialties">Regional Specialties</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </>
              )}

              <div className="col-12 mt-4">
                <button
                  type="submit"
                  className="btn btn-bb-orange w-100 py-2.5 fw-bold rounded-3 shadow-sm"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Creating Account...
                    </>
                  ) : (
                    role === 'owner' ? 'Create Kitchen & Start Selling' : 'Register Customer Account'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="text-center mt-4 text-muted small">
          Already have an account?{' '}
          <Link to="/login" className="fw-bold text-decoration-none" style={{ color: 'var(--bb-orange)' }}>
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
