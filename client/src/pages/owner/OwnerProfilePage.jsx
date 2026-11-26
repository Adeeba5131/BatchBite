import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import { useAuth } from '../../context/AuthContext';

const OwnerProfilePage = () => {
  const { business, updateBusiness } = useAuth();

  const [formData, setFormData] = useState({
    businessName: '',
    tagline: '',
    description: '',
    category: 'Bakery & Pastries',
    contactNumber: '',
    email: '',
    address: '',
    pickupInstructions: '',
    bannerUrl: '',
    logoUrl: '',
    instagram: '',
    whatsapp: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const res = await api.get('/api/business/me');
        if (res.data.success && res.data.business) {
          const b = res.data.business;
          setFormData({
            businessName: b.businessName || '',
            tagline: b.tagline || '',
            description: b.description || '',
            category: b.category || 'Bakery & Pastries',
            contactNumber: b.contactNumber || '',
            email: b.email || '',
            address: b.address || '',
            pickupInstructions: b.pickupInstructions || '',
            bannerUrl: b.bannerUrl || '',
            logoUrl: b.logoUrl || '',
            instagram: b.instagram || '',
            whatsapp: b.whatsapp || '',
          });
        }
      } catch (err) {
        console.error('Failed to load business profile:', err);
      }
    };

    fetchBusiness();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.put('/api/business/me', formData);
      if (res.data.success) {
        updateBusiness(res.data.business);
        setSuccessMsg('Business profile updated successfully!');
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update business profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        <div className="col-lg-2 col-md-3 d-none d-md-block">
          <OwnerSidebar />
        </div>

        <div className="col-lg-10 col-md-9 p-4" style={{ backgroundColor: 'var(--bb-cream)', minHeight: '100vh' }}>
          {/* Header */}
          <div className="mb-4">
            <span className="text-uppercase fw-bold text-warning-emphasis small" style={{ letterSpacing: '1px' }}>
              SETTINGS & BRANDING
            </span>
            <h2 className="fw-extrabold text-dark m-0">Business Profile & Kitchen Settings</h2>
            <p className="text-muted small mt-1">
              Configure your kitchen pickup location, contact info, and customer instructions.
            </p>
          </div>

          {successMsg && (
            <div className="alert alert-success py-2 small shadow-sm mb-3">
              <i className="bi bi-check-circle me-1"></i> {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="alert alert-danger py-2 small shadow-sm mb-3">
              <i className="bi bi-exclamation-triangle me-1"></i> {errorMsg}
            </div>
          )}

          <div className="bb-card p-4">
            <form onSubmit={handleSubmit}>
              <div className="row g-4">
                <div className="col-md-8">
                  <label className="form-label small fw-bold">Business / Kitchen Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Sweet Crust Artisan Bakes"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-4">
                  <label className="form-label small fw-bold">Category *</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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

                <div className="col-12">
                  <label className="form-label small fw-bold">Short Tagline</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Handcrafted Small-Batch Sourdough, Pastries & Rich Brownies"
                    value={formData.tagline}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold">About Your Kitchen / Story</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Tell your customers about your baking philosophy, ingredients, passion..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  ></textarea>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">Business Contact Phone *</label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="+1 (555) 234-5678"
                    value={formData.contactNumber}
                    onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">Business Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="hello@sweetcrustbakes.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold">Kitchen Address (Default Pickup Location) *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. 142 Maplewood Avenue, Kitchen Studio #2B, Portland, OR"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold">Detailed Pickup Instructions</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="e.g. Ring doorbell #2B. Enter through side garden gate. Please bring an insulated cooler bag."
                    value={formData.pickupInstructions}
                    onChange={(e) => setFormData({ ...formData, pickupInstructions: e.target.value })}
                  ></textarea>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    These instructions appear on customer order confirmation receipts.
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">Banner Image URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.bannerUrl}
                    onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">Logo Image URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.logoUrl}
                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">Instagram Handle</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="@sweetcrustbakes"
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">WhatsApp Number</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="+15552345678"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  />
                </div>

                <div className="col-12 pt-3 border-top">
                  <button type="submit" className="btn btn-bb-orange px-4 py-2.5 fw-semibold" disabled={loading}>
                    {loading ? 'Saving Changes...' : 'Save Profile Settings'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerProfilePage;
