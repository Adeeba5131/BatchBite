import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const CartDrawer = () => {
  const {
    cartItems,
    activeBatch,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
  } = useCart();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    if (!isAuthenticated) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  const formattedPickupDate = activeBatch?.pickupDate
    ? new Date(activeBatch.pickupDate).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    : '';

  return (
    <>
      {/* Backdrop */}
      <div
        className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
        style={{ zIndex: 1050 }}
        onClick={() => setIsCartOpen(false)}
      ></div>

      {/* Drawer */}
      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg d-flex flex-column"
        style={{
          width: '100%',
          maxWidth: '440px',
          zIndex: 1055,
          transition: 'transform 0.3s ease-in-out',
        }}
      >
        {/* Header */}
        <div className="p-3.5 border-bottom d-flex justify-content-between align-items-center bg-light">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-basket2-fill text-warning fs-5"></i>
            <h5 className="m-0 fw-bold">Pre-Order Cart ({cartCount})</h5>
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={() => setIsCartOpen(false)}
          ></button>
        </div>

        {/* Batch Pickup Notice Banner */}
        {activeBatch && (
          <div className="p-3 bg-warning bg-opacity-10 border-bottom border-warning-subtle">
            <div className="d-flex align-items-start gap-2">
              <i className="bi bi-clock-history text-warning fs-5 mt-0.5"></i>
              <div className="small">
                <div className="fw-bold text-dark">{activeBatch.title}</div>
                <div className="text-muted">
                  Pickup: <strong>{formattedPickupDate}</strong> ({activeBatch.pickupStartTime} - {activeBatch.pickupEndTime})
                </div>
                <div className="text-muted text-truncate" style={{ maxWidth: '340px' }}>
                  Location: {activeBatch.pickupLocation}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Body / Items list */}
        <div className="p-3 flex-grow-1 overflow-y-auto">
          {cartItems.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-cart-x fs-1 text-secondary opacity-50 mb-3 d-block"></i>
              <h6 className="fw-bold text-dark">Your Pre-Order Cart is Empty</h6>
              <p className="small text-muted mb-4">
                Explore open batches and reserve your freshly baked portions before cutoff!
              </p>
              <button
                className="btn btn-bb-orange btn-sm rounded-pill px-4"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/menu');
                }}
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="d-flex align-items-center gap-3 p-2.5 rounded-3 border bg-light-subtle"
                >
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=150&q=80'}
                    alt={item.name}
                    className="rounded-2"
                    style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                  />

                  <div className="flex-grow-1 min-w-0">
                    <h6 className="mb-0 fw-bold text-dark text-truncate small">
                      {item.name}
                    </h6>
                    <div className="text-warning-emphasis fw-bold small">
                      ${item.price.toFixed(2)} each
                    </div>

                    {/* Stepper */}
                    <div className="d-flex align-items-center gap-2 mt-1">
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-secondary px-2 py-0"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className="btn btn-light px-2.5 py-0 fw-bold border-secondary-subtle">
                          {item.quantity}
                        </span>
                        <button
                          className="btn btn-outline-secondary px-2 py-0"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.remainingQuantity}
                        >
                          +
                        </button>
                      </div>
                      <span className="text-muted small ms-auto fw-semibold">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <button
                    className="btn btn-link text-danger p-1"
                    title="Remove item"
                    onClick={() => removeFromCart(item.productId)}
                  >
                    <i className="bi bi-trash3"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer summary */}
        {cartItems.length > 0 && (
          <div className="p-3 border-top bg-light">
            <div className="d-flex justify-content-between mb-1 small text-muted">
              <span>Subtotal</span>
              <span className="fw-semibold text-dark">${cartTotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between mb-2 small text-muted">
              <span>Pickup & Packaging</span>
              <span className="text-success fw-semibold">FREE</span>
            </div>
            <div className="d-flex justify-content-between mb-3 fs-5 fw-bold text-dark border-top pt-2">
              <span>Total Pre-Order:</span>
              <span style={{ color: 'var(--bb-orange)' }}>${cartTotal.toFixed(2)}</span>
            </div>

            <button
              className="btn btn-bb-orange w-100 py-2.5 fw-bold d-flex align-items-center justify-content-center gap-2 rounded-3 mb-2"
              onClick={handleCheckout}
            >
              <span>Proceed to Checkout</span>
              <i className="bi bi-arrow-right"></i>
            </button>

            <button
              className="btn btn-link text-muted small w-100 p-0 text-decoration-none"
              onClick={clearCart}
            >
              <i className="bi bi-trash me-1"></i> Clear Cart
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
