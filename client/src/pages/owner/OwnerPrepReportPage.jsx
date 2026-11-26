import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axiosInstance';
import OwnerSidebar from '../../components/owner/OwnerSidebar';
import StatusBadge from '../../components/common/StatusBadge';

const OwnerPrepReportPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryBatchId = searchParams.get('batchId');

  const [batches, setBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState(queryBatchId || '');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await api.get('/api/batches/owner/list');
        if (res.data.success && res.data.batches.length > 0) {
          setBatches(res.data.batches);
          if (!selectedBatchId) {
            setSelectedBatchId(res.data.batches[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching batches:', err);
      }
    };
    fetchBatches();
  }, []);

  useEffect(() => {
    if (!selectedBatchId) return;

    const fetchPrepReport = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/analytics/prep-report/${selectedBatchId}`);
        if (res.data.success) {
          setReportData(res.data);
        }
      } catch (err) {
        console.error('Error fetching prep report:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrepReport();
  }, [selectedBatchId]);

  const handleBatchSelect = (e) => {
    const bId = e.target.value;
    setSelectedBatchId(bId);
    setSearchParams({ batchId: bId });
  };

  const handleToggleCheck = (orderId) => {
    setCheckedItems((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const handleExportCSV = () => {
    if (!selectedBatchId) return;
    const token = localStorage.getItem('batchbite_token');
    window.open(`/api/analytics/export-csv/${selectedBatchId}?token=${token}`, '_blank');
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
                KITCHEN PREPARATION & PACKAGING
              </span>
              <h2 className="fw-extrabold text-dark m-0">Bake Sheet & Prep Report</h2>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-secondary rounded-pill px-3 py-2 fw-semibold"
                onClick={() => window.print()}
              >
                <i className="bi bi-printer me-1"></i> Print Sheet
              </button>
              <button
                className="btn btn-success rounded-pill px-3 py-2 fw-semibold"
                onClick={handleExportCSV}
                disabled={!selectedBatchId}
              >
                <i className="bi bi-file-earmark-spreadsheet me-1"></i> Export Orders CSV
              </button>
            </div>
          </div>

          {/* Batch Selector Card */}
          <div className="bb-card p-3 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-md-6">
                <label className="form-label small fw-bold mb-1">Select Scheduled Batch:</label>
                <select
                  className="form-select fw-semibold"
                  value={selectedBatchId}
                  onChange={handleBatchSelect}
                >
                  {batches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.title} (Pickup: {new Date(b.pickupDate).toLocaleDateString()}) - {b.status}
                    </option>
                  ))}
                </select>
              </div>

              {reportData?.batch && (
                <div className="col-md-6">
                  <div className="p-2 bg-light rounded-3 small">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted">Batch Status:</span>
                      <StatusBadge status={reportData.batch.status} />
                    </div>
                    <div className="mt-1">
                      <strong>Pickup:</strong> {new Date(reportData.batch.pickupDate).toLocaleDateString()} ({reportData.batch.pickupTimeWindow})
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning"></div>
              <div className="small text-muted mt-2">Compiling production totals...</div>
            </div>
          ) : !reportData ? (
            <div className="bb-card text-center py-5 p-4 text-muted">
              <h6>Please select a batch to generate the preparation sheet.</h6>
            </div>
          ) : (
            <>
              {/* Production Totals Card */}
              <div className="bb-card p-4 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h5 className="fw-bold m-0 text-dark">Production Quantities Summary</h5>
                    <p className="text-muted small m-0">
                      Total units ordered across confirmed customer pre-orders.
                    </p>
                  </div>
                  <span className="badge bg-primary rounded-pill px-3 py-1.5 fw-bold">
                    {reportData.totalOrdersCount} Total Customer Order(s)
                  </span>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered align-middle mb-0">
                    <thead className="table-light small">
                      <tr>
                        <th>Product Item</th>
                        <th>Category</th>
                        <th className="text-center" style={{ width: '130px' }}>Total to Prepare</th>
                        <th className="text-center" style={{ width: '130px' }}>In-Kitchen / Pending</th>
                        <th className="text-center" style={{ width: '130px' }}>Planned Capacity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.productionTotals?.map((prod, idx) => (
                        <tr key={idx}>
                          <td className="fw-bold text-dark">{prod.name}</td>
                          <td className="small text-muted">{prod.category}</td>
                          <td className="text-center fs-5 fw-extrabold text-success">
                            {prod.totalOrdered}
                          </td>
                          <td className="text-center fw-semibold text-warning-emphasis">
                            {prod.pendingPrep}
                          </td>
                          <td className="text-center text-muted small">
                            {prod.availableCapacity} units
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Packaging Station Checklist */}
              <div className="bb-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h5 className="fw-bold m-0 text-dark">Packaging Station Checklist</h5>
                    <p className="text-muted small m-0">
                      Check off customer boxes as they are packed and tagged for pickup.
                    </p>
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light small">
                      <tr>
                        <th style={{ width: '40px' }}>Packed</th>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Items to Pack</th>
                        <th>Customer Notes</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.packagingList?.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center py-4 text-muted small">
                            No active orders for this batch yet.
                          </td>
                        </tr>
                      ) : (
                        reportData.packagingList?.map((item) => {
                          const isPacked = !!checkedItems[item.orderId];
                          return (
                            <tr key={item.orderId} className={isPacked ? 'table-success bg-opacity-25' : ''}>
                              <td className="text-center">
                                <input
                                  type="checkbox"
                                  className="form-check-input"
                                  checked={isPacked}
                                  onChange={() => handleToggleCheck(item.orderId)}
                                />
                              </td>
                              <td className="fw-bold small">{item.orderNumber}</td>
                              <td className="fw-semibold text-dark small">{item.customerName}</td>
                              <td className="small text-muted">
                                <a href={`tel:${item.customerPhone}`} className="text-decoration-none">
                                  {item.customerPhone}
                                </a>
                              </td>
                              <td className="small fw-semibold text-dark">{item.items}</td>
                              <td className="small text-muted fst-italic">
                                {item.customerNotes !== 'None' ? item.customerNotes : '-'}
                              </td>
                              <td className="small fw-bold">${item.totalAmount?.toFixed(2)}</td>
                              <td>
                                <StatusBadge status={item.status} />
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerPrepReportPage;
