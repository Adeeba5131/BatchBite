import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axiosInstance';
import ProductCard from '../../components/customer/ProductCard';
import CountdownTimer from '../../components/common/CountdownTimer';
import StatusBadge from '../../components/common/StatusBadge';

const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedBatchId = searchParams.get('batchId');

  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState('All');
  const [activeProductDetail, setActiveProductDetail] = useState(null);

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await api.get('/api/batches/public');
        if (res.data.success && res.data.batches.length > 0) {
          setBatches(res.data.batches);

          // If requested batch is in query param, choose that, otherwise choose the first one
          if (requestedBatchId) {
            const match = res.data.batches.find((b) => b._id === requestedBatchId);
            setSelectedBatch(match || res.data.batches[0]);
          } else {
            setSelectedBatch(res.data.batches[0]);
          }
        }
      } catch (err) {
        console.error('Error fetching menu batches:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBatches();
  }, [requestedBatchId]);

  const handleSelectBatch = (batch) => {
    setSelectedBatch(batch);
    setSearchParams({ batchId: batch._id });
  };

  // Filter items in the selected batch
  const filteredItems = (selectedBatch?.items || []).filter((item) => {
    const matchesSearch = item.productName.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const formattedPickupDate = selectedBatch
    ? new Date(selectedBatch.pickupDate).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <div className="py-4 pb-5">
      <div className="container">
        {/* Header */}
        <div className="mb-4">
          <span className="text-uppercase fw-bold text-warning-emphasis small" style={{ letterSpacing: '1px' }}>
            PRE-ORDER DROPS
          </span>
          <h2 className="fw-extrabold text-dark m-0">Browse Scheduled Batches & Menus</h2>
          <p className="text-muted small mt-1">
            Home kitchen menus are baked in limited quantities for specific pickup dates. Pick a batch below to pre-order:
          </p>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning"></div>
            <div className="small text-muted mt-2">Loading active menus...</div>
          </div>
        ) : batches.length === 0 ? (
          <div className="bb-card text-center py-5 p-4">
            <i className="bi bi-shop fs-1 text-muted mb-2 d-block"></i>
            <h5 className="fw-bold">No Open Batches At This Moment</h5>
            <p className="text-muted small mb-0">
              Kitchens are currently preparing existing orders. Please check back soon for the next drop!
            </p>
          </div>
        ) : (
          <>
            {/* Batch Selector Tabs */}
            <div className="mb-4 overflow-x-auto pb-2">
              <div className="d-flex gap-2" style={{ minWidth: 'max-content' }}>
                {batches.map((b) => {
                  const isSelected = selectedBatch?._id === b._id;
                  const totalCap = b.items?.reduce((s, i) => s + (i.availableQuantity || 0), 0) || 0;
                  const totalRes = b.items?.reduce((s, i) => s + (i.reservedQuantity || 0), 0) || 0;
                  const rem = Math.max(0, totalCap - totalRes);

                  return (
                    <button
                      key={b._id}
                      className={`btn text-start p-3 rounded-3 border transition-all ${
                        isSelected
                          ? 'btn-white border-2 border-warning shadow-sm'
                          : 'btn-light border-light-subtle'
                      }`}
                      style={{
                        minWidth: '260px',
                        backgroundColor: isSelected ? '#FFFFFF' : '#F8F9FA',
                      }}
                      onClick={() => handleSelectBatch(b)}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="badge bg-warning bg-opacity-25 text-warning-emphasis rounded-pill small">
                          {b.businessId?.businessName || 'Kitchen'}
                        </span>
                        <CountdownTimer deadline={b.orderDeadline} />
                      </div>
                      <div className="fw-bold text-dark text-truncate mb-1">{b.title}</div>
                      <div className="small text-muted">
                        Pickup: {new Date(b.pickupDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        <span className="ms-2 fw-semibold text-success">({rem} left)</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Batch Summary Banner */}
            {selectedBatch && (
              <div className="bb-card p-4 mb-4 bg-white border-start border-4 border-warning">
                <div className="row g-3 align-items-center">
                  <div className="col-lg-8">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <StatusBadge status={selectedBatch.computedStatus || selectedBatch.status} />
                      <span className="text-muted small">
                        Kitchen: <strong>{selectedBatch.businessId?.businessName}</strong>
                      </span>
                    </div>
                    <h3 className="fw-bold text-dark mb-1">{selectedBatch.title}</h3>
                    <p className="text-muted small mb-3">{selectedBatch.description}</p>

                    <div className="d-flex flex-wrap gap-4 text-muted small">
                      <div>
                        <i className="bi bi-clock-history text-danger me-1"></i>
                        Order Cutoff: <strong>{new Date(selectedBatch.orderDeadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</strong>
                      </div>
                      <div>
                        <i className="bi bi-calendar-check text-success me-1"></i>
                        Pickup: <strong>{formattedPickupDate} ({selectedBatch.pickupStartTime} - {selectedBatch.pickupEndTime})</strong>
                      </div>
                      <div>
                        <i className="bi bi-geo-alt text-danger me-1"></i>
                        Location: <strong>{selectedBatch.pickupLocation}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4 text-lg-end">
                    <div className="p-3 bg-light rounded-3 d-inline-block text-start w-100">
                      <div className="d-flex justify-content-between small fw-bold mb-1">
                        <span>Batch Reservation</span>
                        <span className="text-warning-emphasis">
                          {selectedBatch.items?.reduce((s, i) => s + (i.reservedQuantity || 0), 0)} / {selectedBatch.items?.reduce((s, i) => s + (i.availableQuantity || 0), 0)} claimed
                        </span>
                      </div>
                      <div className="progress" style={{ height: '8px' }}>
                        <div
                          className="progress-bar bb-progress-bar"
                          style={{
                            width: `${
                              ((selectedBatch.items?.reduce((s, i) => s + (i.reservedQuantity || 0), 0) || 0) /
                                (selectedBatch.items?.reduce((s, i) => s + (i.availableQuantity || 0), 0) || 1)) *
                              100
                            }%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Search & Filter Toolbar */}
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
              <div className="d-flex align-items-center gap-2">
                <h5 className="fw-bold m-0 text-dark">
                  Batch Items ({filteredItems.length})
                </h5>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                {/* Search */}
                <div className="input-group input-group-sm" style={{ width: '220px' }}>
                  <span className="input-group-text bg-white border-end-0">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0"
                    placeholder="Search this menu..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button className="btn btn-outline-secondary" onClick={() => setSearch('')}>
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Product Cards Grid */}
            {filteredItems.length === 0 ? (
              <div className="text-center py-5 bg-white rounded-3 border">
                <i className="bi bi-cup-hot fs-2 text-muted mb-2 d-block"></i>
                <h6 className="fw-bold">No products match your search.</h6>
                <button className="btn btn-outline-secondary btn-sm mt-2" onClick={() => setSearch('')}>
                  Clear search
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {filteredItems.map((item, idx) => (
                  <div key={idx} className="col-sm-6 col-lg-4 col-xl-3">
                    <ProductCard
                      product={item}
                      batch={selectedBatch}
                      onDetailsClick={(p) => setActiveProductDetail(p)}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Detail Modal */}
      {activeProductDetail && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1055 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                <div className="modal-header border-0 pb-0">
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setActiveProductDetail(null)}
                  ></button>
                </div>
                <div className="modal-body px-4 pb-4 pt-1">
                  <img
                    src={activeProductDetail.productImage || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80'}
                    alt={activeProductDetail.productName}
                    className="img-fluid rounded-3 mb-3 w-100"
                    style={{ maxHeight: '240px', objectFit: 'cover' }}
                  />
                  <div className="text-muted small fw-bold text-uppercase">
                    {activeProductDetail.productCategory}
                  </div>
                  <h4 className="fw-bold text-dark mt-1">{activeProductDetail.productName}</h4>
                  <div className="fs-4 fw-extrabold mb-3" style={{ color: 'var(--bb-orange)' }}>
                    ${activeProductDetail.unitPrice?.toFixed(2)}
                  </div>
                  <p className="text-muted small mb-3">
                    {activeProductDetail.description || 'Artisan handcrafted recipe prepared in limited numbers.'}
                  </p>

                  <div className="p-3 bg-light rounded-3 small">
                    <div className="fw-bold text-dark mb-1">Batch Stock Status:</div>
                    <div className="text-muted">
                      Total Capacity: {activeProductDetail.availableQuantity} units
                    </div>
                    <div className="text-success fw-bold">
                      Available to order now: {activeProductDetail.remainingQuantity} units
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MenuPage;
