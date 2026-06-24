const router = require('express').Router();

const c = require('../controllers/orderController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

// BUYER
// Create Order
router.post(
  '/',
  verifyToken,
  authorizeRoles('buyer'),
  c.createOrder
);

// View My Orders
router.get(
  '/my',
  verifyToken,
  authorizeRoles('buyer', 'seller'),
  c.getMyOrders
);

// Payment
router.post(
  '/pay/:id',
  verifyToken,
  authorizeRoles('buyer'),
  c.payOrder
);

// Confirm Order Received
router.post(
  '/confirm/:id',
  verifyToken,
  authorizeRoles('buyer'),
  c.confirmOrder
);


// SELLER
// Ship Order
router.post(
  '/ship/:id',
  verifyToken,
  authorizeRoles('seller'),
  c.shipOrder
);

// BUYER + SELLER + ADMIN
// Create Dispute
router.post(
  '/dispute/:id',
  verifyToken,
  authorizeRoles('buyer', 'seller', 'admin'),
  c.disputeOrder
);

// ADMIN
// View All Orders
router.get(
  '/',
  verifyToken,
  authorizeRoles('admin'),
  c.getAllOrders
);

// Sales Dashboard
router.get(
  '/dashboard/sales',
  verifyToken,
  authorizeRoles('admin'),
  c.dashboard
);

module.exports = router;