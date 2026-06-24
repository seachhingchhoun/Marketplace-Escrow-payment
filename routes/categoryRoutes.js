const router = require('express').Router();

const c = require('../controllers/categoryController');

const {
  verifyToken,
  authorizeRoles
} = require('../middleware/authMiddleware');

// CREATE CATEGORY
router.post(
  '/',
  verifyToken,
  authorizeRoles('seller', 'admin'),
  c.createCategory
);

// GET ALL CATEGORY
router.get(
  '/',
  verifyToken,
  authorizeRoles('seller', 'admin'),
  c.getCategories
);

// UPDATE CATEGORY
router.put(
  '/:id',
  verifyToken,
  authorizeRoles('seller', 'admin'),
  c.updateCategory
);

// DELETE CATEGORY
router.delete(
  '/:id',
  verifyToken,
  authorizeRoles('seller', 'admin'),
  c.deleteCategory
);

module.exports = router;