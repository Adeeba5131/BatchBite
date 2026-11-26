import React from 'react';

const StatCard = ({ title, value, icon, subtitle, color = 'primary', badgeText }) => {
  return (
    <div className="bb-card p-3.5 h-100">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <span className="text-muted small fw-semibold text-uppercase" style={{ letterSpacing: '0.5px' }}>
          {title}
        </span>
        <div
          className={`rounded-3 p-2 bg-${color}-subtle text-${color} d-flex align-items-center justify-content-center`}
          style={{ width: '40px', height: '40px' }}
        >
          <i className={`bi ${icon} fs-5`}></i>
        </div>
      </div>

      <div className="d-flex align-items-baseline gap-2 mb-1">
        <h2 className="fw-extrabold text-dark m-0">{value}</h2>
        {badgeText && (
          <span className={`badge bg-${color}-subtle text-${color} rounded-pill small`}>
            {badgeText}
          </span>
        )}
      </div>

      {subtitle && <p className="text-muted small m-0">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
