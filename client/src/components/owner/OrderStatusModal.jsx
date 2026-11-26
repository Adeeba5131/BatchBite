import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import StatusBadge from '../common/StatusBadge';

const OrderStatusModal = ({ isOpen, onClose, onUpdate, order }) => {
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) {
      setNewStatus(order.status || 'Pending');
      setPaymentStatus(order.paymentStatus || 'Pending');
      setNote('');
      setError('');
    }
  }, [order, isOpen]);

  if (!isOpen || !order) return null;

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.patch(`/api/orders/${order._id}/status`, {
        status: newStatus,
        paymentStatus,
        note,
      });

      if (res.data.success) {
        onUpdate(res.data.order);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update order status.');
    } finally {
      setLoading(false);
    }
  };

  const isCancelling = ['Cancelled', 'Rejected'].includes(newStatus) && !['Cancelled', 'Rejected'].includes(order.status);

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
      <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1055 }}>
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
            <div className="modal-header bg-light">
              <div className="d-flex align-items-center gap-2">
                <h5 className="modal-title fw-bold mb-0">Order #{order.orderNumber}</h5>
                <StatusBadge status={order.status} />
              </div>
              <button type="button" className="btn-close" onClick={onClose} disabled={loading}></button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="modal-body p-4">
                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                {/* Customer & Batch Details */}
                <div className="row g-3 mb-4 bg-light p-3 rounded-3 border">
                  <div className="col-md-6">
                    <div className="small text-muted fw-bold">CUSTOMER DETAILS</div>
                    <div className="fw-bold text-dark">{order.pickupDetails?.customerName}</div>
                    <div className="small text-muted">
                      <i className="bi bi-telephone me-1"></i>
                      <a href={`tel:${order.pickupDetails?.customerPhone}`} className="text-decoration-none">
                        {order.pickupDetails?.customerPhone}
                      </a>
                    </div>
                    {order.pickupDetails?.customerEmail && (
                      <div className="small text-muted">
                        <i className="bi bi-envelope me-1"></i> {order.pickupDetails.customerEmail}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <div className="small text-muted fw-bold">BATCH & PICKUP</div>
                    <div className="fw-semibold text-dark">{order.batchTitle}</div>
                    <div className="small text-muted">
                      Date: {new Date(order.pickupDetails?.pickupDate).toLocaleDateString()}
                    </div>
                    <div className="small text-muted">Window: {order.pickupDetails?.pickupTimeWindow}</div>
                  </div>

                  {order.customerNotes && (
                    <div className="col-12 mt-2 pt-2 border-top">
                      <div className="small text-muted fw-bold">CUSTOMER NOTE:</div>
                      <div className="small text-dark fst-italic">"{order.customerNotes}"</div>
                    </div>
                  )}
                </div>

                {/* Ordered Items Table */}
                <div className="mb-4">
                  <div className="small text-muted fw-bold mb-2">ORDERED ITEMS (SNAPSHOT PRICING)</div>
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered align-middle">
                      <thead className="table-light small">
                        <tr>
                          <th>Item</th>
                          <th className="text-center" style={{ width: '80px' }}>Qty</th>
                          <th className="text-end" style={{ width: '100px' }}>Unit Price</th>
                          <th className="text-end" style={{ width: '100px' }}>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items?.map((item, idx) => (
                          <tr key={idx}>
                            <td className="small fw-semibold">{item.productName}</td>
                            <td className="text-center fw-bold">{item.quantity}</td>
                            <td className="text-end small">${item.unitPrice.toFixed(2)}</td>
                            <td className="text-end fw-semibold">${item.subtotal.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th colSpan="3" className="text-end">Total Amount:</th>
                          <th className="text-end fs-6 text-success">${order.totalAmount?.toFixed(2)}</th>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                {/* Status Transition Controls */}
                <div className="row g-3 p-3 rounded-3 border bg-warning-subtle border-warning-subtle">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Update Order Lifecycle Status *</label>
                    <select
                      className="form-select"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                    >
                      <option value="Pending">Pending Approval</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Preparing">Preparing (In Kitchen / Oven)</option>
                      <option value="Ready">Ready for Pickup</option>
                      <option value="Completed">Completed / Picked Up</option>
                      <option value="Cancelled">Cancelled (Release Stock)</option>
                      <option value="Rejected">Rejected (Release Stock)</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Payment Status</label>
                    <select
                      className="form-select"
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                    >
                      <option value="Pending">Payment Pending</option>
                      <option value="Paid">Paid (Cash / UPI / Card)</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold">Status Update Note (Appears in History)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Pastries fresh out of oven, boxed and ready on counter"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>

                  {isCancelling && (
                    <div className="col-12">
                      <div className="alert alert-warning py-2 mb-0 small">
                        <i className="bi bi-exclamation-triangle-fill me-1"></i>
                        <strong>Inventory Stock Release:</strong> Changing to Cancelled or Rejected will automatically release {order.items?.reduce((s, i) => s + i.quantity, 0)} reserved item(s) back to batch available capacity.
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-bb-orange" disabled={loading}>
                  {loading ? 'Saving...' : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderStatusModal;
