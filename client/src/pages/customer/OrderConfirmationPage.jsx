import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import OrderStatusTracker from '../../components/customer/OrderStatusTracker';
import confetti from 'canvas-confetti';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Trigger confetti on mount
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // Ignore if confetti fails
    }

    const fetchOrder = async () => {
      try {
        const res = await api.get(`/api/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.order);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load order confirmation.');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status"></div>
        <div className="mt-2 text-muted">Retrieving your order details...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container py-5 text-center">
        <div className="bb-card p-5 mx-auto" style={{ maxWidth: '500px' }}>
          <i className="bi bi-exclamation-triangle fs-1 text-warning mb-3 d-block"></i>
          <h4 className="fw-bold">Order Not Found</h4>
          <p className="text-muted small mb-4">{error || 'This order does not exist.'}</p>
          <Link to="/" className="btn btn-bb-orange rounded-pill px-4">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-5" style={{ backgroundColor: 'var(--bb-cream)' }}>
      <div className="container" style={{ maxWidth: '850px' }}>
        {/* Success Banner */}
        <div className="text-center mb-5">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 bg-success text-white shadow-sm"
            style={{ width: '72px', height: '72px', fontSize: '2.2rem' }}
          >
            <i className="bi bi-check2"></i>
          </div>
          <span className="badge bg-success bg-opacity-25 text-success rounded-pill fw-bold px-3 py-1 mb-2">
            PRE-ORDER RESERVED & CONFIRMED
          </span>
          <h2 className="fw-extrabold text-dark mb-2">Thank you, {order.pickupDetails?.customerName}!</h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '540px' }}>
            Your portion has been reserved for the scheduled batch: <strong>"{order.batchTitle}"</strong>.
            The kitchen has received your order and will begin prep for pickup!
          </p>

          <div className="d-flex justify-content-center gap-3 mt-3">
            <button
              onClick={() => window.print()}
              className="btn btn-outline-secondary btn-sm rounded-pill px-3"
            >
              <i className="bi bi-printer me-1"></i> Print Receipt
            </button>
            <Link to="/my-orders" className="btn btn-bb-orange btn-sm rounded-pill px-4">
              <i className="bi bi-bag-check me-1"></i> View All My Orders
            </Link>
          </div>
        </div>

        {/* Live Status Stepper */}
        <div className="mb-4">
          <OrderStatusTracker order={order} />
        </div>

        {/* Order Receipt Details */}
        <div className="bb-card p-4">
          <h5 className="fw-bold mb-3 pb-2 border-bottom">Items Reserved</h5>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light small">
                <tr>
                  <th>Product</th>
                  <th className="text-center" style={{ width: '80px' }}>Qty</th>
                  <th className="text-end" style={{ width: '120px' }}>Unit Price</th>
                  <th className="text-end" style={{ width: '120px' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {item.productImage && (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="rounded-2"
                            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                          />
                        )}
                        <span className="fw-semibold text-dark">{item.productName}</span>
                      </div>
                    </td>
                    <td className="text-center fw-bold">{item.quantity}</td>
                    <td className="text-end text-muted">${item.unitPrice.toFixed(2)}</td>
                    <td className="text-end fw-bold text-dark">${item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th colSpan="3" className="text-end">Total Amount:</th>
                  <th className="text-end fs-5 fw-extrabold" style={{ color: 'var(--bb-orange)' }}>
                    ${order.totalAmount?.toFixed(2)}
                  </th>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="p-3 bg-light rounded-3 mt-3 d-flex flex-wrap justify-content-between align-items-center small text-muted">
            <div>
              <strong>Payment Status:</strong>{' '}
              <span className="badge bg-warning text-dark">{order.paymentStatus}</span> ({order.paymentMethod})
            </div>
            <div>
              <strong>Kitchen Contact:</strong> {order.businessId?.contactNumber || 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
