import React from 'react';
import { Link } from 'react-router-dom';
import CountdownTimer from '../common/CountdownTimer';
import StatusBadge from '../common/StatusBadge';

const BatchCard = ({ batch, onSelect }) => {
  const totalCapacity = batch.items?.reduce((s, i) => s + (i.availableQuantity || 0), 0) || 0;
  const totalReserved = batch.items?.reduce((s, i) => s + (i.reservedQuantity || 0), 0) || 0;
  const percentReserved = totalCapacity > 0 ? Math.round((totalReserved / totalCapacity) * 100) : 0;
  const remainingTotal = Math.max(0, totalCapacity - totalReserved);

  const formattedPickupDate = new Date(batch.pickupDate).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="card bb-card bb-card-hover h-100 overflow-hidden">
      {/* Header bar */}
      <div className="p-3 border-bottom d-flex justify-content-between align-items-center bg-light-subtle">
        <StatusBadge status={batch.computedStatus || batch.status} />
        <CountdownTimer deadline={batch.orderDeadline} />
      </div>

      <div className="card-body p-4 d-flex flex-column">
        {/* Business tag */}
        {batch.businessId && (
          <div className="text-muted small mb-1 fw-semibold">
            <i className="bi bi-shop me-1 text-warning"></i>
            {batch.businessId.businessName || 'Home Kitchen'}
          </div>
        )}

        <h4 className="card-title fw-bold text-dark mb-2">{batch.title}</h4>
        <p className="card-text text-muted small flex-grow-1" style={{ minHeight: '40px' }}>
          {batch.description || 'Artisan batch prepared with fresh ingredients. Limited capacity.'}
        </p>

        {/* Pickup & Deadline Info Box */}
        <div className="p-3 rounded-3 mb-3 bg-light border border-light-subtle">
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-calendar-check text-success fs-5"></i>
            <div>
              <div className="small text-muted" style={{ fontSize: '0.75rem' }}>PICKUP DATE & TIME</div>
              <div className="fw-semibold small text-dark">
                {formattedPickupDate} • {batch.pickupStartTime} - {batch.pickupEndTime}
              </div>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-geo-alt text-danger fs-5"></i>
            <div className="text-truncate">
              <div className="small text-muted" style={{ fontSize: '0.75rem' }}>PICKUP LOCATION</div>
              <div className="fw-semibold small text-dark text-truncate">
                {batch.pickupLocation}
              </div>
            </div>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="mb-3">
          <div className="d-flex justify-content-between small fw-semibold mb-1">
            <span className="text-muted">Batch Reserved: {percentReserved}%</span>
            <span className={remainingTotal <= 5 ? 'text-danger' : 'text-success'}>
              {remainingTotal === 0 ? 'SOLD OUT' : `${remainingTotal} items remaining`}
            </span>
          </div>
          <div className="progress" style={{ height: '8px', borderRadius: '10px' }}>
            <div
              className={`progress-bar ${percentReserved >= 90 ? 'bg-danger' : 'bb-progress-bar'}`}
              role="progressbar"
              style={{ width: `${percentReserved}%` }}
              aria-valuenow={percentReserved}
              aria-valuemin="0"
              aria-valuemax="100"
            ></div>
          </div>
        </div>

        {/* Items preview pill tags */}
        <div className="d-flex flex-wrap gap-1 mb-4">
          {batch.items?.slice(0, 3).map((it, idx) => (
            <span key={idx} className="badge bg-light text-dark border px-2 py-1 small">
              {it.productName} • ${it.unitPrice.toFixed(2)}
            </span>
          ))}
          {batch.items?.length > 3 && (
            <span className="badge bg-light text-muted border px-2 py-1 small">
              +{batch.items.length - 3} more
            </span>
          )}
        </div>

        {/* Action Button */}
        {onSelect ? (
          <button
            onClick={() => onSelect(batch)}
            className="btn btn-bb-orange w-100 py-2 d-flex align-items-center justify-content-center gap-2"
            disabled={remainingTotal === 0}
          >
            <i className="bi bi-bag-plus"></i>
            {remainingTotal === 0 ? 'Batch Sold Out' : 'Pre-Order This Batch'}
          </button>
        ) : (
          <Link
            to={`/menu?batchId=${batch._id}`}
            className="btn btn-bb-orange w-100 py-2 d-flex align-items-center justify-content-center gap-2"
          >
            <i className="bi bi-eye"></i> View Menu & Pre-Order
          </Link>
        )}
      </div>
    </div>
  );
};

export default BatchCard;
