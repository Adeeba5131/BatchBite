import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import BatchCard from '../../components/customer/BatchCard';

const HomePage = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOpenBatches = async () => {
      try {
        const res = await api.get('/api/batches/public');
        if (res.data.success) {
          setBatches(res.data.batches);
        }
      } catch (err) {
        console.error('Error fetching public batches:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOpenBatches();
  }, []);

  return (
    <div className="pb-5">
      {/* Hero Section */}
      <section className="py-5" style={{ backgroundColor: 'var(--bb-cream)' }}>
        <div className="container">
          <div className="hero-banner p-4 p-md-5 text-white">
            <div className="row align-items-center g-4">
              <div className="col-lg-7 position-relative" style={{ zIndex: 2 }}>
                <span className="badge bg-warning text-dark px-3 py-1.5 rounded-pill fw-bold mb-3 shadow-sm">
                  <i className="bi bi-clock-history me-1"></i> Small-Batch Pre-Order Drops
                </span>
                <h1 className="display-4 fw-extrabold text-white mb-3" style={{ letterSpacing: '-0.03em' }}>
                  Fresh Artisan Food, Made in Planned Batches.
                </h1>
                <p className="lead text-white-50 mb-4 pe-lg-4">
                  Discover handcrafted sourdough bakes, rich fudge brownies, and slow-simmered weekend meals from local home food creators. Reserve your portion before the batch sells out!
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <Link to="/menu" className="btn btn-bb-orange btn-lg px-4 py-2.5 rounded-pill shadow">
                    <i className="bi bi-bag-check me-2"></i> Explore Active Drops
                  </Link>
                  <Link to="/register?role=owner" className="btn btn-outline-light btn-lg px-4 py-2.5 rounded-pill">
                    <i className="bi bi-shop me-2"></i> Start a Food Kitchen
                  </Link>
                </div>
              </div>

              <div className="col-lg-5 text-center position-relative" style={{ zIndex: 2 }}>
                <div className="position-relative d-inline-block">
                  <img
                    src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=80"
                    alt="Artisan Sourdough"
                    className="img-fluid rounded-4 shadow-lg border border-3 border-warning border-opacity-50"
                    style={{ maxHeight: '340px', objectFit: 'cover' }}
                  />
                  <div
                    className="position-absolute bottom-0 start-0 translate-middle-y bg-white text-dark p-3 rounded-3 shadow-lg ms-3 d-none d-sm-block text-start"
                    style={{ maxWidth: '220px' }}
                  >
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <span className="badge bg-success rounded-circle p-1"></span>
                      <strong className="small">Strict Capacity Limits</strong>
                    </div>
                    <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
                      Zero food waste. Everything baked strictly to pre-orders.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container">
          <div className="text-center mb-5">
            <span className="text-uppercase fw-bold small text-warning-emphasis" style={{ letterSpacing: '1px' }}>
              HOW BATCHBITE WORKS
            </span>
            <h2 className="fw-bold mt-1">Pre-Orders Made Simple & Predictable</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: '600px' }}>
              Home food businesses prepare in planned capacities. Here is how you get your fresh bakes:
            </p>
          </div>

          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="p-4 rounded-4 h-100 bg-light-subtle border">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                  style={{ width: '64px', height: '64px', backgroundColor: '#FFF3E0', color: '#E65100' }}
                >
                  <i className="bi bi-calendar-event fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2">1. Browse Scheduled Batches</h5>
                <p className="text-muted small mb-0">
                  Home chefs publish menus with limited quantities and designated cutoff deadlines.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="p-4 rounded-4 h-100 bg-light-subtle border">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                  style={{ width: '64px', height: '64px', backgroundColor: '#E8F5E9', color: '#1B4332' }}
                >
                  <i className="bi bi-shield-check fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2">2. Reserve Before Cutoff</h5>
                <p className="text-muted small mb-0">
                  Select your quantity. The system reserves your portion atomically before stocks run out.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="p-4 rounded-4 h-100 bg-light-subtle border">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                  style={{ width: '64px', height: '64px', backgroundColor: '#E3F2FD', color: '#0D47A1' }}
                >
                  <i className="bi bi-bag-heart fs-3"></i>
                </div>
                <h5 className="fw-bold mb-2">3. Fresh Pickup</h5>
                <p className="text-muted small mb-0">
                  Pick up your freshly baked warm package right from the local kitchen during the pickup window!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Batches Section */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
            <div>
              <span className="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold mb-1">
                LIVE NOW
              </span>
              <h2 className="fw-bold m-0">Open Pre-Order Batches</h2>
            </div>
            <Link to="/menu" className="btn btn-outline-dark rounded-pill fw-semibold">
              View All Menus <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status"></div>
              <div className="small text-muted mt-2">Loading upcoming drops...</div>
            </div>
          ) : batches.length === 0 ? (
            <div className="text-center py-5 bb-card p-5">
              <i className="bi bi-calendar-x fs-1 text-muted mb-2 d-block"></i>
              <h5 className="fw-bold text-dark">No Active Batches Open Right Now</h5>
              <p className="text-muted small mb-3">
                Check back soon! Our home chefs release fresh batches every week.
              </p>
              <Link to="/menu" className="btn btn-bb-orange btn-sm rounded-pill px-4">
                Explore All Products
              </Link>
            </div>
          ) : (
            <div className="row g-4">
              {batches.map((batch) => (
                <div key={batch._id} className="col-md-6 col-lg-4">
                  <BatchCard batch={batch} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
