import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';

const CheckoutPage = () => {
  const { cartItems, activeBatch, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerNotes, setCustomerNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pay on Pickup (Cash / UPI / Card)');
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!activeBatch || cartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div className="bb-card p-5 mx-auto" style={{ maxWidth: '500px' }}>
          <i className="bi bi-cart-x fs-1 text-muted mb-3 d-block"></i>
          <h4 className="fw-bold">Your Pre-Order Cart is Empty</h4>
          <p className="text-muted small mb-4">
            Browse our scheduled batches to select fresh food portions before ordering.
          </p>
          <Link to="/menu" className="btn btn-bb-orange rounded-pill px-4">
            Browse Menu Batches
          </Link>
        </div>
      </div>
    );
  }

  const formattedPickupDate = new Date(activeBatch.pickupDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!customerName || !customerPhone) {
      setError('Please provide your name and contact phone number for pickup coordination.');
      return;
    }

    if (!agreedTerms) {
      setError('Please confirm that you understand the pickup date and location.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        batchId: activeBatch.id,
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        customerNotes,
        pickupDetails: {
          customerName,
          customerPhone,
          customerEmail,
        },
        paymentMethod,
      };

      const res = await api.post('/api/orders', payload);

      if (res.data.success) {
        const orderId = res.data.order._id;
        clearCart();
        navigate(`/order-confirmation/${orderId}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to place order. A requested item may have just sold out.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5" style={{ backgroundColor: 'var(--bb-cream)' }}>
      <div className="container">
        <div className="mb-4">
          <Link to="/menu" className="text-muted text-decoration-none small">
            <i className="bi bi-arrow-left me-1"></i> Back to Menu
          </Link>
          <h2 className="fw-extrabold text-dark mt-2 mb-1">Confirm Your Pre-Order</h2>
          <p className="text-muted small">
            Your items are freshly prepared strictly for the pickup window specified below.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 shadow-sm rounded-3">
            <i className="bi bi-exclamation-triangle-fill fs-5"></i>
            <div>{error}</div>
          </div>
        )}

        <div className="row g-4">
          {/* Left Form */}
          <div className="col-lg-7">
            <form onSubmit={handlePlaceOrder}>
              {/* Pickup Information Card */}
              <div className="bb-card p-4 mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success"
                    style={{ width: '36px', height: '36px' }}
                  >
                    <i className="bi bi-geo-alt-fill"></i>
                  </div>
                  <h5 className="fw-bold m-0">1. Pickup Information</h5>
                </div>

                <div className="p-3 bg-light rounded-3 mb-3 border">
                  <div className="fw-bold text-dark">{activeBatch.title}</div>
                  <div className="small text-muted mt-1">
                    <i className="bi bi-calendar-check text-success me-1"></i>
                    <strong>Pickup Date:</strong> {formattedPickupDate}
                  </div>
                  <div className="small text-muted mt-1">
                    <i className="bi bi-clock text-warning me-1"></i>
                    <strong>Pickup Window:</strong> {activeBatch.pickupStartTime} - {activeBatch.pickupEndTime}
                  </div>
                  <div className="small text-muted mt-1">
                    <i className="bi bi-pin-map text-danger me-1"></i>
                    <strong>Pickup Address:</strong> {activeBatch.pickupLocation}
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Your Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Alex Rivera"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-bold">Mobile Phone (For Pickup SMS/Call) *</label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="+1 (555) 000-0000"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-bold">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="alex@example.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Special Notes & Payment */}
              <div className="bb-card p-4 mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center bg-warning bg-opacity-10 text-warning"
                    style={{ width: '36px', height: '36px' }}
                  >
                    <i className="bi bi-chat-left-text-fill"></i>
                  </div>
                  <h5 className="fw-bold m-0">2. Kitchen Notes & Payment</h5>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Special Requests or Instructions</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="e.g. Dietary notes, gift ribbon, estimated pickup time within the window..."
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold">Payment Method</label>
                  <div className="form-check p-3 rounded-3 border bg-light mb-2">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="paymentMethod"
                      id="pm1"
                      value="Pay on Pickup (Cash / UPI / Card)"
                      checked={paymentMethod === 'Pay on Pickup (Cash / UPI / Card)'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <label className="form-check-label fw-semibold text-dark ms-2" htmlFor="pm1">
                      Pay on Pickup (Cash / UPI / Tap-to-Pay)
                      <div className="small text-muted fw-normal">
                        Settle payment at the kitchen counter when you pick up your order.
                      </div>
                    </label>
                  </div>

                  <div className="form-check p-3 rounded-3 border bg-light">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="paymentMethod"
                      id="pm2"
                      value="Direct Bank / UPI"
                      checked={paymentMethod === 'Direct Bank / UPI'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <label className="form-check-label fw-semibold text-dark ms-2" htmlFor="pm2">
                      Online Advance / Mock UPI
                      <div className="small text-muted fw-normal">
                        Instant reservation with simulated digital confirmation.
                      </div>
                    </label>
                  </div>
                </div>

                {/* Terms Agreement Checkbox */}
                <div className="form-check mt-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="termsCheck"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    required
                  />
                  <label className="form-check-label small text-muted" htmlFor="termsCheck">
                    I understand this is a pre-order scheduled for pickup on{' '}
                    <strong>{formattedPickupDate}</strong> at <strong>{activeBatch.pickupLocation}</strong>.
                    Orders are baked fresh specifically for each reservation.
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="btn btn-bb-orange btn-lg w-100 py-3 fw-bold rounded-3 shadow"
                disabled={loading || !agreedTerms}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Reserving Your Items...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle me-2"></i>
                    Confirm Pre-Order • ${cartTotal.toFixed(2)}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Order Summary Card */}
          <div className="col-lg-5">
            <div className="bb-card p-4 sticky-top" style={{ top: '90px' }}>
              <h5 className="fw-bold mb-3 pb-2 border-bottom">Order Summary</h5>

              <div className="d-flex flex-column gap-3 mb-4">
                {cartItems.map((item) => (
                  <div key={item.productId} className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={item.image || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=100&q=80'}
                        alt={item.name}
                        className="rounded-2"
                        style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                      />
                      <div>
                        <div className="fw-semibold small text-dark">{item.name}</div>
                        <div className="small text-muted">
                          Qty: {item.quantity} × ${item.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="fw-bold text-dark">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-top pt-3">
                <div className="d-flex justify-content-between small text-muted mb-2">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between small text-muted mb-2">
                  <span>Packaging & Kitchen Fee</span>
                  <span className="text-success fw-bold">FREE</span>
                </div>
                <div className="d-flex justify-content-between fs-5 fw-bold text-dark border-top pt-2 mt-2">
                  <span>Total Due:</span>
                  <span style={{ color: 'var(--bb-orange)' }}>${cartTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="p-3 bg-light rounded-3 mt-4 small text-muted border">
                <div className="d-flex gap-2">
                  <i className="bi bi-shield-check text-success fs-5"></i>
                  <div>
                    <strong>Stock Guarantee:</strong> Your items are reserved in real-time on our servers. You will receive an immediate order number upon confirmation.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
