import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import StatusBadge from '../../components/common/StatusBadge';
import OrderStatusTracker from '../../components/customer/OrderStatusTracker';

const CustomerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  // Cancel order modal state
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  // Selected order for live tracking modal
  const [trackedOrder, setTrackedOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/orders/my');
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrderForCancel) return;

    setCancelling(true);
    setCancelError('');

    try {
      const res = await api.post(`/api/orders/${selectedOrderForCancel._id}/cancel`, {
        reason: cancelReason,
      });

      if (res.data.success) {
        // Refresh orders list
        setOrders((prev) =>
          prev.map((o) => (o._id === selectedOrderForCancel._id ? res.data.order : o))
        );
        setSelectedOrderForCancel(null);
        setCancelReason('');
      }
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Active') {
      return ['Pending', 'Confirmed', 'Preparing', 'Ready'].includes(o.status);
    }
    return o.status === statusFilter;
  });

  return (
    <div className="py-5" style={{ backgroundColor: 'var(--bb-cream)', minHeight: '80vh' }}>
      <div className="container">
        {/* Header */}
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <span className="text-uppercase fw-bold text-warning-emphasis small" style={{ letterSpacing: '1px' }}>
              CUSTOMER PORTAL
            </span>
            <h2 className="fw-extrabold text-dark m-0">My Food Pre-Orders</h2>
          </div>

          <div className="d-flex gap-2">
            <Link to="/menu" className="btn btn-bb-orange rounded-pill px-3 py-2">
              <i className="bi bi-bag-plus me-1"></i> Browse Fresh Drops
            </Link>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="d-flex flex-wrap gap-2 mb-4">
          {['All', 'Active', 'Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              className={`btn btn-sm rounded-pill px-3 py-1.5 fw-semibold ${
                statusFilter === st ? 'btn-dark text-white' : 'btn-outline-secondary bg-white'
              }`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status"></div>
            <div className="small text-muted mt-2">Loading your orders...</div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bb-card text-center py-5 p-4">
            <i className="bi bi-basket3 fs-1 text-muted mb-2 d-block"></i>
            <h5 className="fw-bold text-dark">No Pre-Orders Found</h5>
            <p className="text-muted small mb-4">
              {statusFilter === 'All'
                ? "You haven't placed any pre-orders yet. Browse scheduled batches to reserve your portion!"
                : `No orders found matching the filter "${statusFilter}".`}
            </p>
            <Link to="/menu" className="btn btn-bb-orange rounded-pill px-4">
              Browse Open Batches
            </Link>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filteredOrders.map((order) => {
              const isEligibleToCancel =
                ['Pending', 'Confirmed'].includes(order.status) &&
                (!order.batchId?.orderDeadline || new Date() < new Date(order.batchId.orderDeadline));

              return (
                <div key={order._id} className="bb-card p-4">
                  <div className="row g-3 align-items-center">
                    {/* Col 1: Order Info */}
                    <div className="col-lg-4">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <span className="fw-bold fs-6 text-dark">#{order.orderNumber}</span>
                        <StatusBadge status={order.status} />
                      </div>
                      <div className="fw-semibold text-warning-emphasis small mb-1">
                        {order.batchTitle}
                      </div>
                      <div className="text-muted small">
                        Placed on {new Date(order.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>

                    {/* Col 2: Pickup details */}
                    <div className="col-lg-4">
                      <div className="small text-muted fw-semibold">PICKUP SCHEDULE:</div>
                      <div className="fw-semibold text-dark small">
                        <i className="bi bi-calendar-check text-success me-1"></i>
                        {new Date(order.pickupDetails?.pickupDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                        {' • '}
                        {order.pickupDetails?.pickupTimeWindow}
                      </div>
                      <div className="text-muted small text-truncate" title={order.pickupDetails?.pickupLocation}>
                        <i className="bi bi-geo-alt text-danger me-1"></i>
                        {order.pickupDetails?.pickupLocation}
                      </div>
                    </div>

                    {/* Col 3: Items summary & Total */}
                    <div className="col-lg-2 text-lg-center">
                      <div className="small text-muted">Total Amount</div>
                      <div className="fs-5 fw-extrabold text-dark" style={{ color: 'var(--bb-orange)' }}>
                        ${order.totalAmount?.toFixed(2)}
                      </div>
                      <div className="text-muted small">
                        {order.items?.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </div>
                    </div>

                    {/* Col 4: Action Buttons */}
                    <div className="col-lg-2 text-lg-end d-flex flex-column gap-2">
                      <button
                        className="btn btn-outline-dark btn-sm rounded-pill fw-semibold"
                        onClick={() => setTrackedOrder(order)}
                      >
                        <i className="bi bi-geo me-1"></i> Live Status
                      </button>

                      {isEligibleToCancel ? (
                        <button
                          className="btn btn-outline-danger btn-sm rounded-pill fw-semibold"
                          onClick={() => {
                            setSelectedOrderForCancel(order);
                            setCancelError('');
                          }}
                        >
                          Cancel Order
                        </button>
                      ) : (
                        order.status === 'Cancelled' ? (
                          <span className="text-danger small fst-italic">Order Cancelled</span>
                        ) : (
                          <span
                            className="text-muted small"
                            title="Cannot cancel once kitchen starts preparation or past deadline"
                          >
                            <i className="bi bi-lock me-1"></i> Prep In Progress
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  {/* Items preview dropdown/list */}
                  <div className="mt-3 pt-3 border-top d-flex flex-wrap gap-2">
                    {order.items?.map((item, idx) => (
                      <span key={idx} className="badge bg-light text-dark border px-2.5 py-1.5 small">
                        {item.productName} <strong>(x{item.quantity})</strong> • ${item.subtotal.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Order Modal */}
      {selectedOrderForCancel && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1055 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                <div className="modal-header bg-danger text-white">
                  <h5 className="modal-title fw-bold">Cancel Pre-Order #{selectedOrderForCancel.orderNumber}</h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setSelectedOrderForCancel(null)}
                    disabled={cancelling}
                  ></button>
                </div>

                <form onSubmit={handleCancelSubmit}>
                  <div className="modal-body p-4">
                    {cancelError && <div className="alert alert-danger py-2 small">{cancelError}</div>}

                    <p className="small text-dark mb-3">
                      Are you sure you want to cancel this reservation for <strong>"{selectedOrderForCancel.batchTitle}"</strong>?
                    </p>

                    <div className="alert alert-warning small mb-3">
                      <i className="bi bi-info-circle me-1"></i>
                      <strong>Stock Restoration:</strong> Your reserved {selectedOrderForCancel.items?.reduce((s, i) => s + i.quantity, 0)} item(s) will be automatically returned to the batch available inventory.
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-bold">Reason for Cancellation (Optional)</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Change of schedule, ordered wrong item..."
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="modal-footer bg-light">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setSelectedOrderForCancel(null)}
                      disabled={cancelling}
                    >
                      Keep Order
                    </button>
                    <button type="submit" className="btn btn-danger" disabled={cancelling}>
                      {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Live Tracking Modal */}
      {trackedOrder && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1055 }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                <div className="modal-header border-0 pb-0">
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setTrackedOrder(null)}
                  ></button>
                </div>
                <div className="modal-body p-4 pt-1">
                  <OrderStatusTracker order={trackedOrder} />
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerOrdersPage;
