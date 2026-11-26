import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

const ProductFormModal = ({ isOpen, onClose, onSave, productToEdit }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Bakery & Pastries',
    description: '',
    price: '',
    unit: 'box of 6',
    imageUrl: '',
    dietary: [],
    ingredients: '',
    allergens: '',
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        category: productToEdit.category || 'Bakery & Pastries',
        description: productToEdit.description || '',
        price: productToEdit.price || '',
        unit: productToEdit.unit || 'portion',
        imageUrl: productToEdit.imageUrl || '',
        dietary: productToEdit.dietary || [],
        ingredients: Array.isArray(productToEdit.ingredients) ? productToEdit.ingredients.join(', ') : '',
        allergens: Array.isArray(productToEdit.allergens) ? productToEdit.allergens.join(', ') : '',
        isActive: productToEdit.isActive !== undefined ? productToEdit.isActive : true,
      });
    } else {
      setFormData({
        name: '',
        category: 'Bakery & Pastries',
        description: '',
        price: '',
        unit: 'box of 6',
        imageUrl: '',
        dietary: ['Vegetarian'],
        ingredients: '',
        allergens: '',
        isActive: true,
      });
    }
    setError('');
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const dietaryOptions = ['Vegetarian', 'Vegan', 'Eggless', 'Gluten-Free', 'Dairy-Free', 'Halal', 'Contains Nuts'];

  const handleDietaryToggle = (opt) => {
    setFormData((prev) => {
      const exists = prev.dietary.includes(opt);
      return {
        ...prev,
        dietary: exists ? prev.dietary.filter((d) => d !== opt) : [...prev.dietary, opt],
      };
    });
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('image', file);

    setUploading(true);
    try {
      const res = await api.post('/api/products/upload-image', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setFormData((prev) => ({ ...prev, imageUrl: res.data.imageUrl }));
      }
    } catch (err) {
      setError('Image upload failed. You can also paste an image URL directly.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.price) {
      setError('Product name and price are required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        ingredients: formData.ingredients ? formData.ingredients.split(',').map((s) => s.trim()) : [],
        allergens: formData.allergens ? formData.allergens.split(',').map((s) => s.trim()) : [],
      };

      if (productToEdit) {
        const res = await api.put(`/api/products/${productToEdit._id}`, payload);
        onSave(res.data.product, 'updated');
      } else {
        const res = await api.post('/api/products', payload);
        onSave(res.data.product, 'created');
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
      <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1055 }}>
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
            <div className="modal-header bg-light">
              <h5 className="modal-title fw-bold">
                {productToEdit ? 'Edit Food Product' : 'Add New Food Product'}
              </h5>
              <button type="button" className="btn-close" onClick={onClose} disabled={loading}></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4">
                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label small fw-bold">Product Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Belgian Dark Chocolate Brownie Box"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                      <option value="Brownies & Bars">Brownies & Bars</option>
                      <option value="Artisan Breads">Artisan Breads</option>
                      <option value="Cakes & Pies">Cakes & Pies</option>
                      <option value="Meals & Bowls">Meals & Bowls</option>
                      <option value="Desserts">Desserts</option>
                      <option value="Snacks & Savouries">Snacks & Savouries</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold">Description</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      placeholder="Describe flavours, craftsmanship, serving suggestions..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Standard Price ($) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-control"
                      placeholder="24.50"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Portion / Unit</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. box of 6, loaf (850g), 1kg pot"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    />
                  </div>

                  {/* Image input & upload */}
                  <div className="col-12">
                    <label className="form-label small fw-bold">Product Image</label>
                    <div className="input-group mb-2">
                      <input
                        type="url"
                        className="form-control"
                        placeholder="Paste image URL (e.g. Unsplash URL)"
                        value={formData.imageUrl}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      />
                      {formData.imageUrl && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setFormData({ ...formData, imageUrl: '' })}
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <span className="small text-muted">Or upload photo:</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control form-control-sm w-auto"
                        onChange={handleImageFileUpload}
                        disabled={uploading}
                      />
                      {uploading && <span className="spinner-border spinner-border-sm text-warning"></span>}
                    </div>

                    {formData.imageUrl && (
                      <div className="mt-2">
                        <img
                          src={formData.imageUrl}
                          alt="Preview"
                          className="rounded-3 border"
                          style={{ width: '100px', height: '70px', objectFit: 'cover' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Dietary checkboxes */}
                  <div className="col-12">
                    <label className="form-label small fw-bold">Dietary Preferences</label>
                    <div className="d-flex flex-wrap gap-2">
                      {dietaryOptions.map((opt) => (
                        <button
                          type="button"
                          key={opt}
                          className={`btn btn-sm rounded-pill ${
                            formData.dietary.includes(opt)
                              ? 'btn-success text-white'
                              : 'btn-outline-secondary'
                          }`}
                          onClick={() => handleDietaryToggle(opt)}
                        >
                          {formData.dietary.includes(opt) && <i className="bi bi-check me-1"></i>}
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Key Ingredients (comma-separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 70% Dark Chocolate, French Butter, Eggs"
                      value={formData.ingredients}
                      onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Allergens (comma-separated)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Dairy, Gluten, Tree Nuts"
                      value={formData.allergens}
                      onChange={(e) => setFormData({ ...formData, allergens: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-bb-orange" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : (
                    'Save Product'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductFormModal;
