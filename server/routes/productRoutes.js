const express = require('express');
const router = express.Router();
const {
  createProduct,
  getMyProducts,
  getPublicProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  uploadProductImage,
} = require('../controllers/productController');
const { verifyToken, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/public', getPublicProducts);
router.get('/:id', getProductById);

// Owner routes
router.post('/', verifyToken, requireRole('owner', 'admin'), createProduct);
router.get('/owner/list', verifyToken, requireRole('owner', 'admin'), getMyProducts);
router.put('/:id', verifyToken, requireRole('owner', 'admin'), updateProduct);
router.delete('/:id', verifyToken, requireRole('owner', 'admin'), deleteProduct);
router.patch('/:id/toggle-status', verifyToken, requireRole('owner', 'admin'), toggleProductStatus);
router.post(
  '/upload-image',
  verifyToken,
  requireRole('owner', 'admin'),
  upload.single('image'),
  uploadProductImage
);

module.exports = router;
