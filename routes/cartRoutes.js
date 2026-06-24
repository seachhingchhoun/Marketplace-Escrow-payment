const router = require('express').Router();

const c = require('../controllers/cartController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

// BUYER + SELLER

router.post(
  '/',
  verifyToken,
  authorizeRoles('buyer', 'seller'),
  c.addCart
);

router.get(
  '/',
  verifyToken,
  authorizeRoles('buyer', 'seller'),
  c.getCart
);

router.delete(
  '/:id',
  verifyToken,
  authorizeRoles('buyer', 'seller'),
  c.deleteCart
);

module.exports = router;