import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import StatCard from '../../components/owner/StatCard';

const OwnerAnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/api/analytics/dashboard');
        if (res.data.success) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const maxRevenue = Math.max(...(stats?.salesTrend?.map((d) => d.revenue) || [100]), 100);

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
              BUSINESS INTELLIGENCE
            </span>
            <h2 className="fw-extrabold text-dark m-0">Sales & Order Reports</h2>
            <p className="text-muted small mt-1">
              Analyze daily revenue trends, order fulfillment rates, and customer demand.
            </p>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning"></div>
              <div className="small text-muted mt-2">Loading sales analytics...</div>
            </div>
          ) : (
            <>
              {/* Stat Cards */}
              <div className="row g-3 mb-4">
                <div className="col-sm-6 col-lg-3">
                  <StatCard
                    title="Total Revenue"
                    value={`$${stats?.totalRevenue?.toFixed(2) || '0.00'}`}
                    icon="bi-wallet2"
                    color="success"
                  />
                </div>
                <div className="col-sm-6 col-lg-3">
                  <StatCard
                    title="Total Orders"
                    value={stats?.totalOrders || 0}
                    icon="bi-cart-check"
                    color="primary"
                  />
                </div>
                <div className="col-sm-6 col-lg-3">
                  <StatCard
                    title="Completed Orders"
                    value={stats?.completedOrders || 0}
                    icon="bi-check-circle"
                    color="success"
                  />
                </div>
                <div className="col-sm-6 col-lg-3">
                  <StatCard
                    title="Cancelled Orders"
                    value={stats?.cancelledOrders || 0}
                    icon="bi-x-circle"
                    color="danger"
                  />
                </div>
              </div>

              {/* Sales Chart (CSS/HTML Bar Chart) */}
              <div className="bb-card p-4 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="fw-bold m-0 text-dark">Daily Revenue Trend (Past 7 Days)</h5>
                    <p className="text-muted small m-0">Revenue calculated from confirmed and fulfilled orders.</p>
                  </div>
                  <span className="badge bg-success-subtle text-success border border-success-subtle px-3 py-1.5 rounded-pill small">
                    <i className="bi bi-graph-up-arrow me-1"></i> Live Data
                  </span>
                </div>

                <div className="d-flex align-items-end justify-content-between pt-4" style={{ height: '220px' }}>
                  {stats?.salesTrend?.map((day, idx) => {
                    const heightPercent = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
                    return (
                      <div key={idx} className="d-flex flex-column align-items-center flex-grow-1 mx-1 text-center">
                        <span className="small fw-bold text-dark mb-1" style={{ fontSize: '0.75rem' }}>
                          ${day.revenue.toFixed(0)}
                        </span>
                        <div
                          className="w-100 rounded-top"
                          style={{
                            height: `${Math.max(10, heightPercent * 1.5)}px`,
                            backgroundColor: day.revenue > 0 ? 'var(--bb-orange)' : '#E2E8F0',
                            maxWidth: '45px',
                            transition: 'height 0.4s ease',
                          }}
                          title={`$${day.revenue.toFixed(2)} (${day.orders} orders)`}
                        ></div>
                        <span className="small text-muted mt-2 text-truncate" style={{ fontSize: '0.72rem', maxWidth: '60px' }}>
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Breakdown & Operational Metrics */}
              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="bb-card p-4 h-100">
                    <h5 className="fw-bold mb-3 text-dark">Order Status Breakdown</h5>
                    <div className="d-flex flex-column gap-3">
                      <div>
                        <div className="d-flex justify-content-between small fw-semibold mb-1">
                          <span>Pending Approval</span>
                          <span>{stats?.pendingOrders || 0}</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                          <div
                            className="progress-bar bg-warning"
                            style={{ width: `${stats?.totalOrders ? ((stats.pendingOrders || 0) / stats.totalOrders) * 100 : 0}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between small fw-semibold mb-1">
                          <span>Confirmed / Preparing / Ready</span>
                          <span>{(stats?.confirmedOrders || 0) + (stats?.preparingOrders || 0) + (stats?.readyOrders || 0)}</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                          <div
                            className="progress-bar bg-primary"
                            style={{ width: `${stats?.totalOrders ? (((stats.confirmedOrders || 0) + (stats.preparingOrders || 0) + (stats.readyOrders || 0)) / stats.totalOrders) * 100 : 0}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between small fw-semibold mb-1">
                          <span>Completed & Picked Up</span>
                          <span>{stats?.completedOrders || 0}</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                          <div
                            className="progress-bar bg-success"
                            style={{ width: `${stats?.totalOrders ? ((stats.completedOrders || 0) / stats.totalOrders) * 100 : 0}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between small fw-semibold mb-1">
                          <span>Cancelled / Rejected</span>
                          <span>{stats?.cancelledOrders || 0}</span>
                        </div>
                        <div className="progress" style={{ height: '8px' }}>
                          <div
                            className="progress-bar bg-danger"
                            style={{ width: `${stats?.totalOrders ? ((stats.cancelledOrders || 0) / stats.totalOrders) * 100 : 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="bb-card p-4 h-100">
                    <h5 className="fw-bold mb-3 text-dark">Kitchen Operational Tips</h5>
                    <div className="d-flex flex-column gap-3 small text-muted">
                      <div className="p-3 bg-light rounded-3 border">
                        <strong className="text-dark d-block mb-1">
                          <i className="bi bi-lightbulb text-warning me-1"></i> Pre-Order Capacity Sizing
                        </strong>
                        Set realistic limits per batch based on your oven capacity and prep hours. Never accept more pre-orders than your kitchen can handle.
                      </div>

                      <div className="p-3 bg-light rounded-3 border">
                        <strong className="text-dark d-block mb-1">
                          <i className="bi bi-hourglass text-primary me-1"></i> Early Cutoff Deadlines
                        </strong>
                        Enforce order cutoffs 24 to 48 hours prior to bake day so you can purchase exact ingredient quantities with zero inventory waste.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerAnalyticsPage;
