import React from 'react';

const StatusBadge = ({ status }) => {
  const getBadgeConfig = (s) => {
    switch (s?.toLowerCase()) {
      case 'pending':
        return {
          className: 'badge-status-pending',
          icon: 'bi-hourglass-split',
          label: 'Pending Approval',
        };
      case 'confirmed':
        return {
          className: 'badge-status-confirmed',
          icon: 'bi-check2-circle',
          label: 'Confirmed',
        };
      case 'preparing':
        return {
          className: 'badge-status-preparing',
          icon: 'bi-fire',
          label: 'Baking / In Kitchen',
        };
      case 'ready':
        return {
          className: 'badge-status-ready',
          icon: 'bi-box-seam',
          label: 'Ready for Pickup',
        };
      case 'completed':
        return {
          className: 'badge-status-completed',
          icon: 'bi-check-all',
          label: 'Completed',
        };
      case 'cancelled':
        return {
          className: 'badge-status-cancelled',
          icon: 'bi-x-circle',
          label: 'Cancelled',
        };
      case 'rejected':
        return {
          className: 'badge-status-rejected',
          icon: 'bi-slash-circle',
          label: 'Rejected',
        };
      case 'open':
        return {
          className: 'badge-status-ready',
          icon: 'bi-door-open-fill',
          label: 'Open for Orders',
        };
      case 'upcoming':
        return {
          className: 'badge-status-confirmed',
          icon: 'bi-calendar-event',
          label: 'Opening Soon',
        };
      case 'closed':
        return {
          className: 'badge-status-rejected',
          icon: 'bi-lock-fill',
          label: 'Batch Closed',
        };
      default:
        return {
          className: 'badge-status-pending',
          icon: 'bi-circle',
          label: status || 'Unknown',
        };
    }
  };

  const config = getBadgeConfig(status);

  return (
    <span className={`badge-status ${config.className}`}>
      <i className={`bi ${config.icon}`}></i>
      <span>{config.label}</span>
    </span>
  );
};

export default StatusBadge;
