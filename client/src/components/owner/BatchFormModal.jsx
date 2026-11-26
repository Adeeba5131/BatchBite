import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

const BatchFormModal = ({ isOpen, onClose, onSave, batchToEdit, existingProducts = [] }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    orderDeadline: '',
    preparationDate: '',
    pickupDate: '',
    pickupStartTime: '10:00 AM',
    pickupEndTime: '02:00 PM',
    pickupLocation: '',
    notes: '',
    items: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Format ISO to YYYY-MM-DDTHH:mm for datetime-local
  const toDateTimeLocal = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const toDateLocal = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  useEffect(() => {
    if (batchToEdit) {
      setFormData({
        title: batchToEdit.title || '',
        description: batchToEdit.description || '',
        orderDeadline: toDateTimeLocal(batchToEdit.orderDeadline),
        preparationDate: toDateLocal(batchToEdit.preparationDate),
        pickupDate: toDateLocal(batchToEdit.pickupDate),
        pickupStartTime: batchToEdit.pickupStartTime || '10:00 AM',
        pickupEndTime: batchToEdit.pickupEndTime || '02:00 PM',
        pickupLocation: batchToEdit.pickupLocation || '',
        notes: batchToEdit.notes || '',
        items: batchToEdit.items
          ? batchToEdit.items.map((i) => ({
              productId: i.productId?._id || i.productId,
              productName: i.productName,
              availableQuantity: i.availableQuantity,
              unitPrice: i.unitPrice,
            }))
          : [],
      });
    } else {
      // Default dates: deadline in 2 days, prep in 3 days, pickup in 3 days
      const now = new Date();
      const dl = new Date(now.getTime() + 48 * 60 * 60 * 1000);
      const pr = new Date(now.getTime() + 72 * 60 * 60 * 1000);

      setFormData({
        title: '',
        description: '',
        orderDeadline: toDateTimeLocal(dl),
        preparationDate: toDateLocal(pr),
        pickupDate: toDateLocal(pr),
        pickupStartTime: '10:00 AM',
        pickupEndTime: '02:00 PM',
        pickupLocation: '',
        notes: '',
        items: [],
      });
    }
    setError('');
  }, [batchToEdit, isOpen]);

  if (!isOpen) return null;

  const handleProductSelect = (product) => {
    if (formData.items.some((i) => i.productId === product._id)) return;

    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: product._id,
          productName: product.name,
          unitPrice: product.price,
          availableQuantity: 15, // sensible default capacity
        },
      ],
    }));
  };

  const handleItemChange = (productId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.productId === productId ? { ...it, [field]: value } : it
      ),
    }));
  };

  const handleRemoveItem = (productId) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.productId !== productId),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title) {
      setError('Please provide a batch title.');
      return;
    }

    if (!batchToEdit && formData.items.length === 0) {
      setError('A batch must include at least one food product from your catalog.');
      return;
    }

    const dl = new Date(formData.orderDeadline);
    const pr = new Date(formData.preparationDate);
    const pi = new Date(formData.pickupDate);

    if (dl > pr) {
      setError('Order deadline cutoff must be on or before the preparation date.');
      return;
    }

    if (pr > pi) {
      setError('Preparation date must be on or before the pickup date.');
      return;
    }

    setLoading(true);
    try {
      if (batchToEdit) {
        const res = await api.put(`/api/batches/${batchToEdit._id}`, {
          title: formData.title,
          description: formData.description,
          orderDeadline: formData.orderDeadline,
          preparationDate: formData.preparationDate,
          pickupDate: formData.pickupDate,
          pickupStartTime: formData.pickupStartTime,
          pickupEndTime: formData.pickupEndTime,
          pickupLocation: formData.pickupLocation,
          notes: formData.notes,
        });
        onSave(res.data.batch, 'updated');
      } else {
        const res = await api.post('/api/batches', {
          ...formData,
          items: formData.items.map((i) => ({
            ...i,
            availableQuantity: parseInt(i.availableQuantity, 10),
            unitPrice: parseFloat(i.unitPrice),
          })),
        });
        onSave(res.data.batch, 'created');
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save batch schedule.');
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
                {batchToEdit ? 'Edit Batch Schedule' : 'Create & Schedule Food Batch'}
              </h5>
              <button type="button" className="btn-close" onClick={onClose} disabled={loading}></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4">
                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-bold">Batch Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Saturday Artisan Pastry & Sourdough Drop"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold">Description / Menu Note</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="What makes this batch special? Ingredients source, limited spots..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    ></textarea>
                  </div>

                  {/* Dates & Times */}
                  <div className="col-md-4">
                    <label className="form-label small fw-bold text-danger">
                      <i className="bi bi-clock-history me-1"></i> Pre-Order Deadline Cutoff *
                    </label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={formData.orderDeadline}
                      onChange={(e) => setFormData({ ...formData, orderDeadline: e.target.value })}
                      required
                    />
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      Orders automatically close at this time
                    </div>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-bold text-primary">
                      <i className="bi bi-fire me-1"></i> Preparation / Bake Date *
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.preparationDate}
                      onChange={(e) => setFormData({ ...formData, preparationDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-bold text-success">
                      <i className="bi bi-calendar-check me-1"></i> Pickup Date *
                    </label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.pickupDate}
                      onChange={(e) => setFormData({ ...formData, pickupDate: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-bold">Pickup Starts At</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="10:00 AM"
                      value={formData.pickupStartTime}
                      onChange={(e) => setFormData({ ...formData, pickupStartTime: e.target.value })}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-bold">Pickup Ends At</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="02:00 PM"
                      value={formData.pickupEndTime}
                      onChange={(e) => setFormData({ ...formData, pickupEndTime: e.target.value })}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Pickup Location Address *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 142 Maplewood Ave, Front Porch, Portland"
                      value={formData.pickupLocation}
                      onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                      required
                    />
                  </div>

                  {/* Batch Menu Selection (Only for creation) */}
                  {!batchToEdit && (
                    <div className="col-12 mt-4 pt-3 border-top">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="form-label fw-bold mb-0">
                          Batch Menu & Limited Stock Allocation *
                        </label>
                        <span className="small text-muted">
                          {formData.items.length} item(s) selected
                        </span>
                      </div>

                      {/* Product Selector Dropdown */}
                      <div className="mb-3">
                        <label className="small text-muted">Add product from your catalog:</label>
                        <div className="d-flex flex-wrap gap-2 mt-1">
                          {existingProducts.filter((p) => p.isActive).map((p) => {
                            const isSelected = formData.items.some((i) => i.productId === p._id);
                            return (
                              <button
                                key={p._id}
                                type="button"
                                className={`btn btn-sm rounded-pill ${
                                  isSelected ? 'btn-secondary disabled' : 'btn-outline-dark'
                                }`}
                                onClick={() => handleProductSelect(p)}
                                disabled={isSelected}
                              >
                                {isSelected ? <i className="bi bi-check2 me-1"></i> : <i className="bi bi-plus me-1"></i>}
                                {p.name} (${p.price.toFixed(2)})
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Selected Items Table */}
                      {formData.items.length > 0 ? (
                        <div className="table-responsive">
                          <table className="table table-bordered table-sm align-middle">
                            <thead className="table-light">
                              <tr>
                                <th>Product</th>
                                <th style={{ width: '130px' }}>Capacity (Units)</th>
                                <th style={{ width: '130px' }}>Unit Price ($)</th>
                                <th style={{ width: '50px' }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {formData.items.map((item) => (
                                <tr key={item.productId}>
                                  <td className="fw-semibold small">{item.productName}</td>
                                  <td>
                                    <input
                                      type="number"
                                      min="1"
                                      className="form-control form-control-sm"
                                      value={item.availableQuantity}
                                      onChange={(e) =>
                                        handleItemChange(item.productId, 'availableQuantity', e.target.value)
                                      }
                                      required
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      className="form-control form-control-sm"
                                      value={item.unitPrice}
                                      onChange={(e) =>
                                        handleItemChange(item.productId, 'unitPrice', e.target.value)
                                      }
                                      required
                                    />
                                  </td>
                                  <td className="text-center">
                                    <button
                                      type="button"
                                      className="btn btn-link text-danger p-0"
                                      onClick={() => handleRemoveItem(item.productId)}
                                    >
                                      <i className="bi bi-trash"></i>
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-3 bg-light rounded text-center small text-muted">
                          Click products above to add them to this batch with planned quantities.
                        </div>
                      )}
                    </div>
                  )}

                  <div className="col-12">
                    <label className="form-label small fw-bold">Internal Kitchen Notes</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Proofing starts Thursday evening. Double packaging on cheesecakes."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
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
                      Publishing...
                    </>
                  ) : (
                    batchToEdit ? 'Save Changes' : 'Publish Batch & Open Orders'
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

export default BatchFormModal;
