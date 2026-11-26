import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import StatusBadge from '../../components/common/StatusBadge';
import OrderStatusModal from '../../components/owner/OrderStatusModal';

const OwnerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('All');
  const [batchFilter, setBatchFilter] = useState('All');
  const [search, setSearch] = useState('');

  // Selected Order for Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [ordersRes, batchesRes] = await Promise.all([
        api.get('/api/orders/business', {
          params: {
            status: statusFilter !== 'All' ? statusFilter : undefined,
            batchId: batchFilter !== 'All' ? batchFilter : undefined,
            search: search || undefined,
          },
        }),
        api.get('/api/batches/owner/list'),
      ]);

      if (ordersRes.data.success) {
        setOrders(ordersRes.data.orders);
      }
      if (batchesRes.data.success) {
        setBatches(batchesRes.data.batches);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, batchFilter]);

  const handleOrderUpdated = (updatedOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
    );
    setActionMessage(`Order #${updatedOrder.orderNumber} updated to ${updatedOrder.status}.`);
    setTimeout(() => setActionMessage(''), 3000);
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
                ORDER FULFILLMENT
              </span>
              <h2 className="fw-extrabold text-dark m-0">Customer Pre-Orders</h2>
            </div>
            <div className="text-muted small">
              Total Found: <strong>{orders.length} order(s)</strong>
            </div>
          </div>

          {actionMessage && (
            <div className="alert alert-success py-2 small shadow-sm mb-3">
              <i className="bi bi-check-circle me-1"></i> {actionMessage}
            </div>
          )}

          {/* Filter Toolbar */}
          <div className="bb-card p-3 mb-4">
            <div className="row g-2 align-items-center">
              <div className="col-md-4">
                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search by customer name, phone, order #..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchOrders()}
                  />
                  <button className="btn btn-outline-secondary" onClick={fetchOrders}>
                    Search
                  </button>
                </div>
              </div>

              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={batchFilter}
                  onChange={(e) => setBatchFilter(e.target.value)}
                >
                  <option value="All">All Batches</option>
                  {batches.map((b) => (
                    <option key={b._id} value={b._id}>{b.title}</option>
                  ))}
                </select>
              </div>

              <div className="col-md-4">
                <select
                  className="form-select form-select-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending Approval</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Preparing">Preparing (In Kitchen)</option>
                  <option value="Ready">Ready for Pickup</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bb-card p-4">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-warning"></div>
                <div className="small text-muted mt-2">Loading orders...</div>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-5 text-muted">
                <i className="bi bi-receipt fs-1 mb-2 d-block opacity-50"></i>
                <h6 className="fw-bold">No orders found matching filters.</h6>
                <p className="small mb-0">Orders will appear here as soon as customers pre-order from your menu.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Order #</th>
                      <th>Customer Details</th>
                      <th>Batch Offering</th>
                      <th>Pickup Schedule</th>
                      <th>Items Ordered</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th className="text-end">Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord._id}>
                        <td className="fw-bold small">{ord.orderNumber}</td>
                        <td>
                          <div className="fw-semibold text-dark small">{ord.pickupDetails?.customerName}</div>
                          <div className="small text-muted">
                            <i className="bi bi-telephone me-1"></i> {ord.pickupDetails?.customerPhone}
                          </div>
                          {ord.customerNotes && (
                            <span className="badge bg-warning-subtle text-dark border small mt-1" title={ord.customerNotes}>
                              Note: {ord.customerNotes.substring(0, 25)}...
                            </span>
                          )}
                        </td>

                        <td className="small text-muted text-truncate" style={{ maxWidth: '180px' }}>
                          {ord.batchTitle}
                        </td>

                        <td>
                          <div className="small fw-semibold text-dark">
                            {new Date(ord.pickupDetails?.pickupDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </div>
                          <div className="small text-muted">{ord.pickupDetails?.pickupTimeWindow}</div>
                        </td>

                        <td>
                          <div className="small fw-semibold text-dark">
                            {ord.items?.map((it, idx) => (
                              <div key={idx} className="text-truncate" style={{ maxWidth: '200px' }}>
                                {it.productName} <strong>(x{it.quantity})</strong>
                              </div>
                            ))}
                          </div>
                        </td>

                        <td>
                          <div className="fw-bold fs-6 text-dark">${ord.totalAmount?.toFixed(2)}</div>
                          <div className="small text-muted">{ord.paymentStatus}</div>
                        </td>

                        <td>
                          <StatusBadge status={ord.status} />
                        </td>

                        <td className="text-end">
                          <button
                            className="btn btn-bb-orange btn-sm rounded-pill px-3 py-1 fw-semibold"
                            onClick={() => setSelectedOrder(ord)}
                          >
                            Update
                          </button>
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

      <OrderStatusModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        onUpdate={handleOrderUpdated}
      />
    </div>
  );
};

export default OwnerOrdersPage;
