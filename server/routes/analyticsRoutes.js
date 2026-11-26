const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getBatchPrepReport,
  exportBatchOrdersCSV,
} = require('../controllers/analyticsController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');

// Owner analytics & preparation reports
router.get('/dashboard', verifyToken, requireRole('owner', 'admin'), getDashboardStats);
router.get('/prep-report/:batchId', verifyToken, requireRole('owner', 'admin'), getBatchPrepReport);
router.get('/export-csv/:batchId', verifyToken, requireRole('owner', 'admin'), exportBatchOrdersCSV);

module.exports = router;
