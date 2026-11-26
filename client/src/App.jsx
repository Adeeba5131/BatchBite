import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';

// Common components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import CartDrawer from './components/customer/CartDrawer';

// Customer pages
import HomePage from './pages/customer/HomePage';
import MenuPage from './pages/customer/MenuPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderConfirmationPage from './pages/customer/OrderConfirmationPage';
import CustomerOrdersPage from './pages/customer/CustomerOrdersPage';
import TrackOrderPage from './pages/customer/TrackOrderPage';

// Owner pages
import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import OwnerBatchesPage from './pages/owner/OwnerBatchesPage';
import OwnerProductsPage from './pages/owner/OwnerProductsPage';
import OwnerOrdersPage from './pages/owner/OwnerOrdersPage';
import OwnerPrepReportPage from './pages/owner/OwnerPrepReportPage';
import OwnerAnalyticsPage from './pages/owner/OwnerAnalyticsPage';
import OwnerProfilePage from './pages/owner/OwnerProfilePage';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Floating Cart Trigger (visible only on customer storefront when items are in cart)
const FloatingCartButton = () => {
  const { cartCount, setIsCartOpen } = useCart();
  const { isOwner } = useAuth();
  const location = useLocation();

  const isOwnerRoute = location.pathname.startsWith('/owner');
  const isCheckoutRoute = location.pathname === '/checkout';

  if (cartCount === 0 || isOwner || isOwnerRoute || isCheckoutRoute) {
    return null;
  }

  return (
    <button
      className="floating-cart-btn"
      onClick={() => setIsCartOpen(true)}
      title="Open Pre-Order Cart"
    >
      <i className="bi bi-basket2-fill fs-5"></i>
      <span>Review Pre-Order ({cartCount})</span>
    </button>
  );
};

const AppContent = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <CartDrawer />
      <FloatingCartButton />

      <main className="flex-grow-1">
        <Routes>
          {/* Customer / Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Customer Authenticated Routes */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute requiredRole="customer">
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:id"
            element={
              <ProtectedRoute requiredRole="customer">
                <OrderConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute requiredRole="customer">
                <CustomerOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/track/:id"
            element={
              <ProtectedRoute>
                <TrackOrderPage />
              </ProtectedRoute>
            }
          />

          {/* Owner Admin Routes */}
          <Route
            path="/owner/dashboard"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/batches"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerBatchesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/products"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/orders"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/prep-report"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerPrepReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/analytics"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerAnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/profile"
            element={
              <ProtectedRoute requiredRole="owner">
                <OwnerProfilePage />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="container py-5 text-center">
                <div className="bb-card p-5 mx-auto" style={{ maxWidth: '500px' }}>
                  <i className="bi bi-compass fs-1 text-muted mb-3 d-block"></i>
                  <h3 className="fw-bold">Page Not Found</h3>
                  <p className="text-muted small mb-4">
                    The page you are looking for does not exist or has been moved.
                  </p>
                  <a href="/" className="btn btn-bb-orange rounded-pill px-4">
                    Return to Home
                  </a>
                </div>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
