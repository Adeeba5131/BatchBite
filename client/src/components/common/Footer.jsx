import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-auto py-5" style={{ backgroundColor: 'var(--bb-green-dark)', color: '#D8F3DC' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                style={{
                  background: 'linear-gradient(135deg, #FF7A00, #E65100)',
                  color: 'white',
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                }}
              >
                <i className="bi bi-cake2"></i>
              </div>
              <h4 className="m-0 text-white brand-font">BatchBite</h4>
            </div>
            <p className="small text-white-50 pe-lg-4">
              BatchBite empowers home-based bakers, tiffin creators, and artisan chefs to organize planned batches, accept pre-orders with strict capacity limits, and eliminate food waste.
            </p>
            <div className="d-flex gap-3 text-white-50">
              <span className="badge bg-dark border border-secondary text-light px-3 py-2 rounded-pill">
                <i className="bi bi-shield-check text-warning me-1"></i> Pre-Order Protection
              </span>
              <span className="badge bg-dark border border-secondary text-light px-3 py-2 rounded-pill">
                <i className="bi bi-lightning-charge text-warning me-1"></i> Zero Waste Baking
              </span>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="text-white fw-bold mb-3">For Foodies</h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
              <li><Link to="/menu" className="text-decoration-none text-white-50 hover-text-white">Active Drops</Link></li>
              <li><Link to="/my-orders" className="text-decoration-none text-white-50 hover-text-white">Order Status</Link></li>
              <li><Link to="/menu?dietary=Vegetarian" className="text-decoration-none text-white-50 hover-text-white">Vegetarian Bakes</Link></li>
              <li><Link to="/menu?dietary=Vegan" className="text-decoration-none text-white-50 hover-text-white">Vegan Treats</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="text-white fw-bold mb-3">Home Kitchens</h6>
            <ul className="list-unstyled small text-white-50 d-flex flex-column gap-2">
              <li><Link to="/register" className="text-decoration-none text-white-50 hover-text-white">Start Your Food Business</Link></li>
              <li><Link to="/owner/dashboard" className="text-decoration-none text-white-50 hover-text-white">Owner Portal</Link></li>
              <li><Link to="/owner/batches" className="text-decoration-none text-white-50 hover-text-white">Batch Scheduling</Link></li>
              <li><Link to="/owner/prep-report" className="text-decoration-none text-white-50 hover-text-white">Bake Sheet Generator</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-white fw-bold mb-3">Batch Schedule Note</h6>
            <div className="p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <p className="small mb-1 text-white">
                <i className="bi bi-clock-history text-warning me-2"></i>
                Pre-orders close strictly at each batch deadline to ensure fresh ingredient procurement.
              </p>
              <div className="small text-white-50 mt-2">
                Need support? <span className="text-warning">support@batchbite.local</span>
              </div>
            </div>
          </div>
        </div>

        <hr className="my-4 border-secondary opacity-25" />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center small text-white-50">
          <div>&copy; {new Date().getFullYear()} BatchBite Inc. Handcrafted for home food businesses.</div>
          <div className="mt-2 mt-sm-0">
            <span>Built with MERN Stack • React.js • Node.js • MongoDB</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
