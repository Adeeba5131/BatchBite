import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import StatusBadge from '../../components/common/StatusBadge';
import BatchFormModal from '../../components/owner/BatchFormModal';

const OwnerBatchesPage = () => {
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [batchToEdit, setBatchToEdit] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const [batchesRes, productsRes] = await Promise.all([
        api.get('/api/batches/owner/list', {
          params: {
            status: statusFilter !== 'All' ? statusFilter : undefined,
            search: search || undefined,
          },
        }),
        api.get('/api/products/owner/list'),
      ]);

      if (batchesRes.data.success) {
        setBatches(batchesRes.data.batches);
      }
      if (productsRes.data.success) {
        setProducts(productsRes.data.products);
      }
    } catch (err) {
      console.error('Failed to load batches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, [statusFilter]);

  const handleStatusChange = async (batchId, newStatus) => {
    try {
      const res = await api.patch(`/api/batches/${batchId}/status`, { status: newStatus });
      if (res.data.success) {
        setBatches((prev) =>
          prev.map((b) => (b._id === batchId ? { ...b, status: newStatus, computedStatus: newStatus } : b))
        );
        setActionMessage(`Batch status updated to ${newStatus}.`);
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDeleteBatch = async (batchId, batchTitle) => {
    const confirm = window.confirm(`Are you sure you want to delete "${batchTitle}"?`);
    if (!confirm) return;

    try {
      const res = await api.delete(`/api/batches/${batchId}`);
      if (res.data.success) {
        setBatches((prev) => prev.filter((b) => b._id !== batchId));
        setActionMessage(`Batch "${batchTitle}" was deleted.`);
        setTimeout(() => setActionMessage(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete batch.');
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
                PRODUCTION SCHEDULE
              </span>
              <h2 className="fw-extrabold text-dark m-0">Manage Food Batches</h2>
            </div>

            <button
              className="btn btn-bb-orange rounded-pill px-3 py-2 fw-semibold"
              onClick={() => {
                setBatchToEdit(null);
                setIsModalOpen(true);
              }}
            >
              <i className="bi bi-calendar-plus me-1"></i> Schedule New Batch
            </button>
          </div>

          {actionMessage && (
            <div className="alert alert-success py-2 small shadow-sm mb-3">
              <i className="bi bi-check-circle me-1"></i> {actionMessage}
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="bb-card p-3 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <div className="d-flex flex-wrap gap-2">
                {['All', 'Open', 'Upcoming', 'Preparing', 'Ready', 'Completed', 'Closed', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                      statusFilter === st ? 'btn-dark text-white' : 'btn-outline-secondary bg-white'
                    }`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="input-group input-group-sm" style={{ width: '220px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search batches..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchBatches()}
                />
                <button className="btn btn-outline-secondary" onClick={fetchBatches}>
                  <i className="bi bi-search"></i>
                </button>
              </div>
            </div>
          </div>

          {/* Batches Table */}
          <div className="bb-card p-4">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-warning"></div>
                <div className="small text-muted mt-2">Loading batch schedules...</div>
              </div>
            ) : batches.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-calendar-x fs-1 mb-2 d-block opacity-50"></i>
                <h6 className="fw-bold">No batches found for this filter.</h6>
                <p className="small mb-3">Create a scheduled batch offering with limited quantities to start taking orders.</p>
                <button
                  className="btn btn-bb-orange btn-sm rounded-pill px-3"
                  onClick={() => {
                    setBatchToEdit(null);
                    setIsModalOpen(true);
                  }}
                >
                  Schedule Your First Batch
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Batch Title & Description</th>
                      <th>Order Cutoff</th>
                      <th>Pickup Window</th>
                      <th>Inventory Capacity</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches.map((b) => (
                      <tr key={b._id}>
                        <td>
                          <div className="fw-bold text-dark">{b.title}</div>
                          <div className="small text-muted text-truncate" style={{ maxWidth: '280px' }}>
                            {b.description || 'No description added.'}
                          </div>
                          <div className="mt-1">
                            {b.items?.map((it, idx) => (
                              <span key={idx} className="badge bg-light text-dark border me-1 small">
                                {it.productName}: {it.reservedQuantity}/{it.availableQuantity}
                              </span>
                            ))}
                          </div>
                        </td>

                        <td>
                          <div className="small fw-semibold text-danger">
                            {new Date(b.orderDeadline).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </div>
                          <div className="small text-muted">
                            {new Date(b.orderDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>

                        <td>
                          <div className="small fw-semibold text-dark">
                            {new Date(b.pickupDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                          </div>
                          <div className="small text-muted">
                            {b.pickupStartTime} - {b.pickupEndTime}
                          </div>
                        </td>

                        <td>
                          <div className="small fw-bold text-dark">
                            {b.totalReserved} / {b.totalCapacity} reserved
                          </div>
                          <div className="small text-success fw-semibold">
                            {b.totalRemaining} remaining
                          </div>
                          <div className="progress mt-1" style={{ height: '6px', width: '120px' }}>
                            <div
                              className="progress-bar bb-progress-bar"
                              style={{ width: `${b.totalCapacity > 0 ? (b.totalReserved / b.totalCapacity) * 100 : 0}%` }}
                            ></div>
                          </div>
                        </td>

                        <td>
                          <select
                            className="form-select form-select-sm w-auto fw-semibold"
                            value={b.status}
                            onChange={(e) => handleStatusChange(b._id, e.target.value)}
                          >
                            <option value="Upcoming">Upcoming</option>
                            <option value="Open">Open</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Ready">Ready</option>
                            <option value="Completed">Completed</option>
                            <option value="Closed">Closed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>

                        <td className="text-end">
                          <div className="d-flex justify-content-end align-items-center gap-1">
                            <Link
                              to={`/owner/prep-report?batchId=${b._id}`}
                              className="btn btn-outline-success btn-sm"
                              title="View Production Prep Sheet"
                            >
                              <i className="bi bi-clipboard2-check"></i>
                            </Link>
                            <button
                              className="btn btn-outline-secondary btn-sm"
                              title="Edit batch details"
                              onClick={() => {
                                setBatchToEdit(b);
                                setIsModalOpen(true);
                              }}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              title="Delete batch"
                              onClick={() => handleDeleteBatch(b._id, b.title)}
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

      <BatchFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        batchToEdit={batchToEdit}
        existingProducts={products}
        onSave={() => {
          fetchBatches();
          setActionMessage(batchToEdit ? 'Batch updated successfully!' : 'New batch scheduled & published!');
          setTimeout(() => setActionMessage(''), 3000);
        }}
      />
    </div>
  );
};

export default OwnerBatchesPage;
