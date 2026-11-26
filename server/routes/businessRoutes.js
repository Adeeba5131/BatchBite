const express = require('express');
const router = express.Router();
const {
  getMyBusiness,
  updateMyBusiness,
  getPublicBusinesses,
  getPublicBusinessById,
} = require('../controllers/businessController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Public routes
router.get('/public', getPublicBusinesses);
router.get('/public/:id', getPublicBusinessById);

// Owner routes
router.get('/me', verifyToken, requireRole('owner', 'admin'), getMyBusiness);
router.put('/me', verifyToken, requireRole('owner', 'admin'), updateMyBusiness);

module.exports = router;
