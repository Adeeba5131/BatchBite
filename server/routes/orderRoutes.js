const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getBusinessOrders,
  getOrderById,
  updateOrderStatus,
  cancelCustomerOrder,
} = require('../controllers/orderController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Customer pre-order actions
router.post('/', verifyToken, requireRole('customer', 'admin'), createOrder);
router.get('/my', verifyToken, requireRole('customer', 'admin'), getMyOrders);
router.post('/:id/cancel', verifyToken, requireRole('customer', 'admin'), cancelCustomerOrder);

// Owner order management
router.get('/business', verifyToken, requireRole('owner', 'admin'), getBusinessOrders);
router.patch('/:id/status', verifyToken, requireRole('owner', 'admin'), updateOrderStatus);

// Common: view order details
router.get('/:id', verifyToken, getOrderById);

module.exports = router;
