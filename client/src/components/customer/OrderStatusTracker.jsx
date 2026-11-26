import React from 'react';
import StatusBadge from '../common/StatusBadge';

const OrderStatusTracker = ({ order }) => {
  const steps = [
    { key: 'Pending', label: 'Order Placed', icon: 'bi-hourglass' },
    { key: 'Confirmed', label: 'Confirmed by Kitchen', icon: 'bi-check2-circle' },
    { key: 'Preparing', label: 'In Kitchen Prep', icon: 'bi-fire' },
    { key: 'Ready', label: 'Ready for Pickup', icon: 'bi-box-seam' },
    { key: 'Completed', label: 'Picked Up', icon: 'bi-bag-check' },
  ];

  const getStepIndex = (status) => {
    switch (status) {
      case 'Pending': return 0;
      case 'Confirmed': return 1;
      case 'Preparing': return 2;
      case 'Ready': return 3;
      case 'Completed': return 4;
      default: return -1;
    }
  };

  const currentIndex = getStepIndex(order.status);
  const isCancelled = order.status === 'Cancelled' || order.status === 'Rejected';

  return (
    <div className="bb-card p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom gap-2">
        <div>
          <span className="text-muted small">ORDER NUMBER</span>
          <h4 className="fw-bold mb-0 text-dark">#{order.orderNumber}</h4>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {isCancelled ? (
        <div className="alert alert-danger d-flex align-items-center gap-3 p-3 rounded-3 mb-4">
          <i className="bi bi-x-octagon-fill fs-2 text-danger"></i>
          <div>
            <h6 className="fw-bold mb-1">
              {order.status === 'Cancelled' ? 'Order Cancelled' : 'Order Rejected by Kitchen'}
            </h6>
            <p className="mb-0 small text-danger-emphasis">
              {order.cancellationReason || 'This order was cancelled and inventory was returned to the batch menu.'}
            </p>
          </div>
        </div>
      ) : (
        /* Stepper */
        <div className="mb-4">
          <div className="stepper-track">
            {/* Progress line */}
            <div
              className="stepper-progress"
              style={{
                width: `${(Math.max(0, currentIndex) / (steps.length - 1)) * 90}%`,
              }}
            ></div>

            {steps.map((step, idx) => {
              const isCompleted = idx < currentIndex;
              const isActive = idx === currentIndex;

              return (
                <div
                  key={step.key}
                  className={`stepper-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                >
                  <div className="stepper-circle">
                    {isCompleted ? (
                      <i className="bi bi-check-lg"></i>
                    ) : (
                      <i className={`bi ${step.icon}`}></i>
                    )}
                  </div>
                  <div className="stepper-label">{step.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pickup Details Card */}
      <div className="row g-3 bg-light rounded-3 p-3 border">
        <div className="col-md-6">
          <div className="small text-muted fw-semibold mb-1">
            <i className="bi bi-geo-alt text-danger me-1"></i> PICKUP LOCATION & INSTRUCTIONS
          </div>
          <div className="fw-bold text-dark">{order.pickupDetails?.pickupLocation}</div>
          {order.businessId?.pickupInstructions && (
            <p className="small text-muted mb-0 mt-1 fst-italic">
              "{order.businessId.pickupInstructions}"
            </p>
          )}
        </div>

        <div className="col-md-6">
          <div className="small text-muted fw-semibold mb-1">
            <i className="bi bi-clock text-warning me-1"></i> PICKUP WINDOW
          </div>
          <div className="fw-bold text-dark">
            {new Date(order.pickupDetails?.pickupDate).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </div>
          <div className="small text-muted">{order.pickupDetails?.pickupTimeWindow}</div>
        </div>
      </div>

      {/* Status History Timeline */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className="mt-4 pt-3 border-top">
          <h6 className="fw-bold mb-3 small text-muted text-uppercase" style={{ letterSpacing: '0.5px' }}>
            Live Status Activity
          </h6>
          <div className="d-flex flex-column gap-2">
            {order.statusHistory.map((hist, idx) => (
              <div key={idx} className="d-flex align-items-start gap-2 small">
                <i className="bi bi-check-circle text-success mt-0.5"></i>
                <div className="flex-grow-1">
                  <span className="fw-semibold text-dark">{hist.status}</span>
                  {hist.note && <span className="text-muted ms-1">— {hist.note}</span>}
                </div>
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {new Date(hist.changedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderStatusTracker;
