import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import StatCard from '../../components/owner/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import OrderStatusModal from '../../components/owner/OrderStatusModal';
import BatchFormModal from '../../components/owner/BatchFormModal';
import ProductFormModal from '../../components/owner/ProductFormModal';

const OwnerDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, productsRes] = await Promise.all([
        api.get('/api/analytics/dashboard'),
        api.get('/api/products/owner/list'),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (productsRes.data.success) {
        setProducts(productsRes.data.products);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOrderUpdated = (updatedOrder) => {
    setStats((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        recentOrders: prev.recentOrders.map((o) => (o._id === updatedOrder._id ? updatedOrder : o)),
      };
    });
    fetchDashboardData();
  };

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        {/* Sidebar */}
        <div className="col-lg-2 col-md-3 d-none d-md-block">
          <OwnerSidebar />
        </div>

        {/* Main Content Area */}
        <div className="col-lg-10 col-md-9 p-4" style={{ backgroundColor: 'var(--bb-cream)', minHeight: '100vh' }}>
          {/* Header & Quick Action Buttons */}
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
            <div>
              <span className="text-uppercase fw-bold text-warning-emphasis small" style={{ letterSpacing: '1px' }}>
                KITCHEN OPERATIONS OVERVIEW
              </span>
              <h2 className="fw-extrabold text-dark m-0">Owner Dashboard</h2>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                className="btn btn-bb-orange rounded-pill px-3 py-2 fw-semibold"
                onClick={() => setIsBatchModalOpen(true)}
              >
                <i className="bi bi-calendar-plus me-1"></i> Schedule New Batch
              </button>
              <button
                className="btn btn-outline-dark rounded-pill px-3 py-2 fw-semibold"
                onClick={() => setIsProductModalOpen(true)}
              >
                <i className="bi bi-plus-circle me-1"></i> Add Food Product
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status"></div>
              <div className="small text-muted mt-2">Loading operations data...</div>
            </div>
          ) : (
            <>
              {/* Stat Cards Grid */}
              <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-3">
                  <StatCard
                    title="Confirmed Sales"
                    value={`$${stats?.totalRevenue?.toFixed(2) || '0.00'}`}
                    icon="bi-currency-dollar"
                    color="success"
                    subtitle="Revenue from confirmed/completed bakes"
                  />
                </div>

                <div className="col-sm-6 col-xl-3">
                  <StatCard
                    title="Total Pre-Orders"
                    value={stats?.totalOrders || 0}
                    icon="bi-receipt"
                    color="primary"
                    subtitle="Lifetime customer reservations"
                  />
                </div>

                <div className="col-sm-6 col-xl-3">
                  <StatCard
                    title="Pending Review"
                    value={stats?.pendingOrders || 0}
                    icon="bi-hourglass-split"
                    color="warning"
                    badgeText={stats?.pendingOrders > 0 ? 'Needs Attention' : null}
                    subtitle="Awaiting kitchen confirmation"
                  />
                </div>

                <div className="col-sm-6 col-xl-3">
                  <StatCard
                    title="In Preparation"
                    value={stats?.preparingOrders || 0}
                    icon="bi-fire"
                    color="danger"
                    subtitle="Currently in oven / prep"
                  />
                </div>
              </div>

              {/* Second Row: Capacity Tracking & Sales Trend */}
              <div className="row g-4 mb-4">
                {/* Active Batches Capacity Bar */}
                <div className="col-lg-7">
                  <div className="bb-card p-4 h-100">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <h5 className="fw-bold m-0 text-dark">Live Batch Capacity Tracking</h5>
                        <p className="text-muted small m-0">
                          Track inventory reservations against maximum planned capacity.
                        </p>
                      </div>
                      <Link to="/owner/batches" className="btn btn-link text-decoration-none small fw-semibold p-0">
                        View All Batches <i className="bi bi-chevron-right"></i>
                      </Link>
                    </div>

                    {stats?.batchUtilization && stats.batchUtilization.length > 0 ? (
                      <div className="d-flex flex-column gap-3">
                        {stats.batchUtilization.map((b) => (
                          <div key={b.id} className="p-3 bg-light rounded-3 border">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <span className="fw-bold text-dark small">{b.title}</span>
                              <span className="small text-muted">
                                Pickup: {new Date(b.pickupDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                              </span>
                            </div>

                            <div className="d-flex justify-content-between small text-muted mb-1">
                              <span>Reserved: {b.totalReserved} of {b.totalAvailable} items</span>
                              <span className={`fw-bold ${b.percentage >= 90 ? 'text-danger' : 'text-success'}`}>
                                {b.percentage}% claimed ({b.totalAvailable - b.totalReserved} remaining)
                              </span>
                            </div>

                            <div className="progress" style={{ height: '8px' }}>
                              <div
                                className={`progress-bar ${b.percentage >= 90 ? 'bg-danger' : 'bb-progress-bar'}`}
                                style={{ width: `${b.percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-muted small">
                        No active open batches. Schedule a batch to start taking pre-orders!
                      </div>
                    )}
                  </div>
                </div>

                {/* 7-Day Sales Snapshot */}
                <div className="col-lg-5">
                  <div className="bb-card p-4 h-100 d-flex flex-column">
                    <h5 className="fw-bold mb-1 text-dark">7-Day Sales Breakdown</h5>
                    <p className="text-muted small mb-3">Recent daily order volume and revenue.</p>

                    <div className="d-flex flex-column gap-2 flex-grow-1 justify-content-center">
                      {stats?.salesTrend?.map((day, idx) => (
                        <div key={idx} className="d-flex align-items-center justify-content-between py-1 border-bottom border-light">
                          <span className="small text-muted">{day.label}</span>
                          <div className="d-flex align-items-center gap-3">
                            <span className="badge bg-light text-dark border small">{day.orders} order(s)</span>
                            <span className="fw-bold small text-dark" style={{ minWidth: '70px', textAlign: 'right' }}>
                              ${day.revenue.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-2 border-top text-end">
                      <Link to="/owner/analytics" className="small fw-semibold text-decoration-none">
                        View Detailed Analytics <i className="bi bi-arrow-right"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Third Row: Recent Customer Orders */}
              <div className="bb-card p-4 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h5 className="fw-bold m-0 text-dark">Recent Pre-Orders</h5>
                    <p className="text-muted small m-0">Click any order to update status or view line items.</p>
                  </div>
                  <Link to="/owner/orders" className="btn btn-outline-dark btn-sm rounded-pill fw-semibold px-3">
                    View All Orders
                  </Link>
                </div>

                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light small">
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Batch</th>
                        <th>Pickup Date</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats?.recentOrders?.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-4 text-muted small">
                            No orders placed yet.
                          </td>
                        </tr>
                      ) : (
                        stats?.recentOrders?.map((ord) => (
                          <tr key={ord._id}>
                            <td className="fw-bold small">{ord.orderNumber}</td>
                            <td>
                              <div className="small fw-semibold text-dark">{ord.pickupDetails?.customerName}</div>
                              <div className="small text-muted">{ord.pickupDetails?.customerPhone}</div>
                            </td>
                            <td className="small text-muted text-truncate" style={{ maxWidth: '180px' }}>
                              {ord.batchTitle}
                            </td>
                            <td className="small text-muted">
                              {new Date(ord.pickupDetails?.pickupDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </td>
                            <td className="small text-muted">
                              {ord.items?.reduce((s, i) => s + i.quantity, 0)} pcs
                            </td>
                            <td className="fw-bold text-dark small">${ord.totalAmount?.toFixed(2)}</td>
                            <td>
                              <StatusBadge status={ord.status} />
                            </td>
                            <td className="text-end">
                              <button
                                className="btn btn-outline-primary btn-sm rounded-pill py-1 px-2.5 small fw-semibold"
                                onClick={() => setSelectedOrder(ord)}
                              >
                                Manage
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      <OrderStatusModal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        order={selectedOrder}
        onUpdate={handleOrderUpdated}
      />

      <BatchFormModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        existingProducts={products}
        onSave={() => fetchDashboardData()}
      />

      <ProductFormModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={() => fetchDashboardData()}
      />
    </div>
  );
};

export default OwnerDashboardPage;
