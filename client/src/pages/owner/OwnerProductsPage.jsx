import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import ProductFormModal from '../../components/owner/ProductFormModal';

const OwnerProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [activeFilter, setActiveFilter] = useState('All');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/products/owner/list', {
        params: {
          search: search || undefined,
          category: categoryFilter,
          active: activeFilter,
        },
      });

      if (res.data.success) {
        setProducts(res.data.products);
        setCategories(res.data.categories || []);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, activeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleToggleStatus = async (productId) => {
    try {
      const res = await api.patch(`/api/products/${productId}/toggle-status`);
      if (res.data.success) {
        setProducts((prev) =>
          prev.map((p) => (p._id === productId ? { ...p, isActive: res.data.isActive } : p))
        );
        setActionMessage(res.data.message);
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (err) {
      console.error('Failed to toggle status:', err);
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    const confirm = window.confirm(`Are you sure you want to delete "${productName}" from your catalog?`);
    if (!confirm) return;

    try {
      const res = await api.delete(`/api/products/${productId}`);
      if (res.data.success) {
        setProducts((prev) => prev.filter((p) => p._id !== productId));
        setActionMessage(`"${productName}" was deleted.`);
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product.');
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
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
            <div>
              <span className="text-uppercase fw-bold text-warning-emphasis small" style={{ letterSpacing: '1px' }}>
                FOOD CATALOG
              </span>
              <h2 className="fw-extrabold text-dark m-0">Manage Food Products</h2>
            </div>

            <button
              className="btn btn-bb-orange rounded-pill px-3 py-2 fw-semibold"
              onClick={() => {
                setProductToEdit(null);
                setIsModalOpen(true);
              }}
            >
              <i className="bi bi-plus-circle me-1"></i> Add Food Product
            </button>
          </div>

          {actionMessage && (
            <div className="alert alert-success py-2 small shadow-sm mb-3">
              <i className="bi bi-check-circle me-1"></i> {actionMessage}
            </div>
          )}

          {/* Filter Bar */}
          <div className="bb-card p-3 mb-4">
            <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
              <div className="col-md-5">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search by product name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <button type="submit" className="btn btn-outline-secondary">
                    Search
                  </button>
                </div>
              </div>

              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <select
                  className="form-select form-select-sm"
                  value={activeFilter}
                  onChange={(e) => setActiveFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="true">Active Only</option>
                  <option value="false">Deactivated Only</option>
                </select>
              </div>
            </form>
          </div>

          {/* Products Table */}
          <div className="bb-card p-4">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-warning"></div>
                <div className="small text-muted mt-2">Loading products...</div>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-cake2 fs-1 mb-2 d-block opacity-50"></i>
                <h6 className="fw-bold">No food products found.</h6>
                <p className="small mb-3">Add items to your catalog so you can schedule them into batch menus.</p>
                <button
                  className="btn btn-bb-orange btn-sm rounded-pill px-3"
                  onClick={() => {
                    setProductToEdit(null);
                    setIsModalOpen(true);
                  }}
                >
                  Create First Product
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th style={{ width: '80px' }}>Image</th>
                      <th>Product Name</th>
                      <th>Category</th>
                      <th>Price / Unit</th>
                      <th>Dietary</th>
                      <th>Status</th>
                      <th className="text-end" style={{ width: '160px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <img
                            src={p.imageUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=120&q=80'}
                            alt={p.name}
                            className="rounded-3 border"
                            style={{ width: '56px', height: '56px', objectFit: 'cover' }}
                          />
                        </td>
                        <td>
                          <div className="fw-bold text-dark">{p.name}</div>
                          <div className="small text-muted text-truncate" style={{ maxWidth: '280px' }}>
                            {p.description || 'No description added.'}
                          </div>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border small">
                            {p.category}
                          </span>
                        </td>
                        <td>
                          <span className="fw-bold fs-6 text-dark">${p.price.toFixed(2)}</span>
                          <span className="small text-muted ms-1">/ {p.unit}</span>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-1">
                            {p.dietary?.map((d, i) => (
                              <span key={i} className="badge bg-light-subtle text-success border border-success-subtle small">
                                {d}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="form-check form-switch m-0">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              checked={p.isActive}
                              onChange={() => handleToggleStatus(p._id)}
                              title="Toggle active status"
                            />
                            <span className={`small ms-1 ${p.isActive ? 'text-success fw-bold' : 'text-muted'}`}>
                              {p.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              className="btn btn-outline-secondary"
                              title="Edit product"
                              onClick={() => {
                                setProductToEdit(p);
                                setIsModalOpen(true);
                              }}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-outline-danger"
                              title="Delete product"
                              onClick={() => handleDeleteProduct(p._id, p.name)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productToEdit={productToEdit}
        onSave={(savedProduct, action) => {
          if (action === 'created') {
            setProducts((prev) => [savedProduct, ...prev]);
            setActionMessage(`Product "${savedProduct.name}" created!`);
          } else {
            setProducts((prev) => prev.map((p) => (p._id === savedProduct._id ? savedProduct : p)));
            setActionMessage(`Product "${savedProduct.name}" updated!`);
          }
          setTimeout(() => setActionMessage(''), 3000);
        }}
      />
    </div>
  );
};

export default OwnerProductsPage;
