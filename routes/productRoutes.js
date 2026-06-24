const r = require('express').Router();
const c = require('../controllers/productController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// =====================
// PUBLIC (ALL LOGGED USER CAN VIEW)
// =====================
r.get(
  '/',
  verifyToken,
  authorizeRoles('buyer', 'seller', 'admin'),
  c.getProducts
);

r.get(
  '/search',
  verifyToken,
  authorizeRoles('buyer', 'seller', 'admin'),
  c.searchProduct
);

r.get(
  '/:id',
  verifyToken,
  authorizeRoles('buyer', 'seller', 'admin'),
  c.getProduct
);

// =====================
// SELLER ONLY (CREATE PRODUCT)
// =====================
r.post(
  '/create',
  verifyToken,
  authorizeRoles('seller'),
  c.createProduct
);

// =====================
// SELLER ONLY (UPDATE OWN PRODUCT ONLY)
// =====================
r.put(
  '/:id',
  verifyToken,
  authorizeRoles('seller'),
  c.updateProduct
);

// =====================
// SELLER ONLY (DELETE OWN PRODUCT ONLY)
// =====================
r.delete(
  '/:id',
  verifyToken,
  authorizeRoles('seller'),
  c.deleteProduct
);

module.exports = r;