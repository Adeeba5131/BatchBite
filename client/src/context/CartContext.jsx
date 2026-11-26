import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('batchbite_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeBatch, setActiveBatch] = useState(() => {
    try {
      const saved = localStorage.getItem('batchbite_active_batch');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('batchbite_cart', JSON.stringify(cartItems));
    if (cartItems.length === 0) {
      setActiveBatch(null);
      localStorage.removeItem('batchbite_active_batch');
    }
  }, [cartItems]);

  useEffect(() => {
    if (activeBatch) {
      localStorage.setItem('batchbite_active_batch', JSON.stringify(activeBatch));
    }
  }, [activeBatch]);

  // Add item to cart
  const addToCart = (product, batch, requestedQuantity = 1) => {
    // Check if adding from a different batch
    if (activeBatch && activeBatch.id !== batch._id && cartItems.length > 0) {
      const confirmSwitch = window.confirm(
        `Your cart already has items from "${activeBatch.title}". Pre-orders must be placed per batch for designated pickup dates. Clear cart and switch to "${batch.title}"?`
      );
      if (!confirmSwitch) return false;

      // Reset cart for the new batch
      const newItem = {
        productId: product._id,
        name: product.name,
        price: product.unitPrice || product.price,
        image: product.imageUrl || product.productImage || '',
        quantity: Math.min(requestedQuantity, product.remainingQuantity || 99),
        remainingQuantity: product.remainingQuantity || 99,
      };

      setCartItems([newItem]);
      setActiveBatch({
        id: batch._id,
        title: batch.title,
        pickupDate: batch.pickupDate,
        pickupStartTime: batch.pickupStartTime,
        pickupEndTime: batch.pickupEndTime,
        pickupLocation: batch.pickupLocation,
        orderDeadline: batch.orderDeadline,
      });
      setIsCartOpen(true);
      return true;
    }

    // Set batch if cart was empty
    if (!activeBatch || cartItems.length === 0) {
      setActiveBatch({
        id: batch._id,
        title: batch.title,
        pickupDate: batch.pickupDate,
        pickupStartTime: batch.pickupStartTime,
        pickupEndTime: batch.pickupEndTime,
        pickupLocation: batch.pickupLocation,
        orderDeadline: batch.orderDeadline,
      });
    }

    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.productId === product._id);
      const maxAllowed = product.remainingQuantity !== undefined ? product.remainingQuantity : 99;

      if (existing) {
        const newQty = Math.min(existing.quantity + requestedQuantity, maxAllowed);
        return prevItems.map((item) =>
          item.productId === product._id ? { ...item, quantity: newQty } : item
        );
      } else {
        const itemToAdd = {
          productId: product._id,
          name: product.name,
          price: product.unitPrice || product.price,
          image: product.imageUrl || product.productImage || '',
          quantity: Math.min(requestedQuantity, maxAllowed),
          remainingQuantity: maxAllowed,
        };
        return [...prevItems, itemToAdd];
      }
    });

    setIsCartOpen(true);
    return true;
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          const clamped = Math.min(newQuantity, item.remainingQuantity || 99);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
    setActiveBatch(null);
    localStorage.removeItem('batchbite_cart');
    localStorage.removeItem('batchbite_active_batch');
  };

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        activeBatch,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal: Math.round(cartTotal * 100) / 100,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
