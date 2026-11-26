const express = require('express');
const router = express.Router();
const {
  createBatch,
  getMyBatches,
  getPublicBatches,
  getBatchById,
  updateBatch,
  updateBatchStatus,
  deleteBatch,
} = require('../controllers/batchController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Public routes
router.get('/public', getPublicBatches);
router.get('/:id', getBatchById);

// Owner routes
router.post('/', verifyToken, requireRole('owner', 'admin'), createBatch);
router.get('/owner/list', verifyToken, requireRole('owner', 'admin'), getMyBatches);
router.put('/:id', verifyToken, requireRole('owner', 'admin'), updateBatch);
router.patch('/:id/status', verifyToken, requireRole('owner', 'admin'), updateBatchStatus);
router.delete('/:id', verifyToken, requireRole('owner', 'admin'), deleteBatch);

module.exports = router;
