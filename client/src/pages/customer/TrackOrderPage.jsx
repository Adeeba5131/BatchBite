import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import OrderStatusTracker from '../../components/customer/OrderStatusTracker';

const TrackOrderPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/api/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.order);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Order not found.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning"></div>
        <div className="small text-muted mt-2">Locating order tracker...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container py-5 text-center">
        <div className="bb-card p-5 mx-auto" style={{ maxWidth: '500px' }}>
          <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
          <h4 className="fw-bold">Order Not Found</h4>
          <p className="text-muted small mb-4">{error || 'Could not find details for this order.'}</p>
          <Link to="/my-orders" className="btn btn-bb-orange rounded-pill px-4">
            Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-5" style={{ backgroundColor: 'var(--bb-cream)', minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <div className="mb-4">
          <Link to="/my-orders" className="text-muted text-decoration-none small">
            <i className="bi bi-arrow-left me-1"></i> Back to My Pre-Orders
          </Link>
          <h2 className="fw-extrabold text-dark mt-2 mb-1">Live Order Tracking</h2>
          <p className="text-muted small">
            Real-time fulfillment activity and pickup countdown for pre-order #{order.orderNumber}.
          </p>
        </div>

        <OrderStatusTracker order={order} />

        <div className="mt-4 text-center">
          <Link to="/menu" className="btn btn-outline-dark rounded-pill px-4">
            Browse More Menus
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TrackOrderPage;
