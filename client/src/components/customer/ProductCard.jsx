import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';

const ProductCard = ({ product, batch, onDetailsClick }) => {
  const [qty, setQty] = useState(1);
  const { addToCart, cartItems } = useCart();

  const remaining = product.remainingQuantity !== undefined
    ? product.remainingQuantity
    : (product.availableQuantity ? product.availableQuantity - (product.reservedQuantity || 0) : 10);

  // Check how many already in cart
  const inCartItem = cartItems.find((i) => i.productId === (product.productId || product._id));
  const inCartQty = inCartItem ? inCartItem.quantity : 0;
  const effectiveRemaining = Math.max(0, remaining - inCartQty);

  const handleIncrement = () => {
    if (qty < effectiveRemaining) setQty((prev) => prev + 1);
  };

  const handleDecrement = () => {
    if (qty > 1) setQty((prev) => prev - 1);
  };

  const handleAdd = () => {
    if (effectiveRemaining <= 0) return;
    const productFormatted = {
      _id: product.productId || product._id,
      name: product.productName || product.name,
      unitPrice: product.unitPrice || product.price,
      imageUrl: product.productImage || product.imageUrl || '',
      remainingQuantity: remaining,
    };
    addToCart(productFormatted, batch, qty);
    setQty(1);
  };

  const fallbackImage = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80';
  const displayImage = product.productImage || product.imageUrl || fallbackImage;

  return (
    <div className="card bb-card bb-card-hover h-100 overflow-hidden d-flex flex-column">
      {/* Image with dietary tags */}
      <div className="position-relative">
        <img
          src={displayImage}
          alt={product.productName || product.name}
          className="food-card-img"
          onError={(e) => { e.target.src = fallbackImage; }}
        />
        <div className="position-absolute top-0 start-0 m-2 d-flex flex-wrap gap-1">
          {product.dietary?.map((tag, idx) => (
            <span key={idx} className="badge bg-dark bg-opacity-75 text-white backdrop-blur py-1 px-2 rounded-pill small">
              {tag}
            </span>
          ))}
        </div>
        <div className="position-absolute bottom-0 end-0 m-2">
          <span className={`badge rounded-pill px-2.5 py-1.5 fw-bold shadow-sm ${
            effectiveRemaining === 0
              ? 'bg-danger'
              : effectiveRemaining <= 4
              ? 'bg-warning text-dark'
              : 'bg-white text-dark border'
          }`}>
            {effectiveRemaining === 0 ? 'Sold Out' : `Only ${effectiveRemaining} left`}
          </span>
        </div>
      </div>

      <div className="card-body p-3.5 d-flex flex-column flex-grow-1">
        <div className="text-muted small fw-semibold text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.5px' }}>
          {product.productCategory || product.category || 'Specialty'}
        </div>

        <h5 className="card-title fw-bold text-dark mt-1 mb-1">
          {product.productName || product.name}
        </h5>

        <p className="card-text text-muted small flex-grow-1 mb-3" style={{ minHeight: '38px' }}>
          {product.description ? (
            product.description.length > 90
              ? `${product.description.substring(0, 90)}...`
              : product.description
          ) : (
            'Freshly prepared for this scheduled batch pickup.'
          )}
        </p>

        {/* Price & Unit */}
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <div>
            <span className="fs-4 fw-extrabold" style={{ color: 'var(--bb-orange)' }}>
              ${(product.unitPrice || product.price || 0).toFixed(2)}
            </span>
            {product.unit && (
              <span className="text-muted small ms-1">/ {product.unit}</span>
            )}
          </div>
          {onDetailsClick && (
            <button
              onClick={() => onDetailsClick(product)}
              className="btn btn-link p-0 text-decoration-none text-muted small fw-semibold"
            >
              Details <i className="bi bi-chevron-right"></i>
            </button>
          )}
        </div>

        {/* Add to Cart Actions */}
        {effectiveRemaining > 0 ? (
          <div className="d-flex align-items-center gap-2 mt-auto">
            <div className="input-group input-group-sm" style={{ width: '100px' }}>
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={handleDecrement}
                disabled={qty <= 1}
              >
                -
              </button>
              <span className="form-control text-center bg-white fw-bold">{qty}</span>
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={handleIncrement}
                disabled={qty >= effectiveRemaining}
              >
                +
              </button>
            </div>
            <button
              onClick={handleAdd}
              className="btn btn-bb-orange btn-sm flex-grow-1 py-2 fw-semibold d-flex align-items-center justify-content-center gap-1"
            >
              <i className="bi bi-bag-plus"></i>
              <span>Pre-Order</span>
            </button>
          </div>
        ) : (
          <button className="btn btn-secondary btn-sm w-100 py-2 mt-auto" disabled>
            <i className="bi bi-x-circle me-1"></i> Sold Out for this Batch
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
