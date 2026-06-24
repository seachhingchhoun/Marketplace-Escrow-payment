const Product = require("../models/productModel");
const { pool } = require("../config/database");

// ===============================
// GET ALL PRODUCTS
// ===============================
exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category || null;

    let data;

    if (category) {
      data = await Product.filter(category);
    } else {
      data = await Product.getAll(page, limit);
    }

    res.status(200).json({
      success: true,
      page,
      limit,
      total: data.length,
      data
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================
// GET BY ID
// ===============================
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.getById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    res.json({ success: true, data: product });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================
// CREATE PRODUCT (SELLER ONLY)
// ===============================
exports.createProduct = async (req, res) => {
  try {
    const { name, price, category_id, description, stock } = req.body;

    if (!name || !price || !category_id || stock == null) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    const id = await Product.create({
      name,
      price,
      category_id,
      description,
      stock,
      user_id: req.user.id
    });

    await pool.query(
      `INSERT INTO audit_logs(user_id, activity) VALUES(?, ?)`,
      [req.user.id, `Created product ${name}`]
    );

    res.status(201).json({
      success: true,
      message: "Product created",
      id
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================
// UPDATE PRODUCT (OWN PRODUCT ONLY)
// ===============================
exports.updateProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    // CHECK OWNERSHIP FIRST (IMPORTANT FIX)
    const product = await Product.getBySeller(productId, req.user.id);

    if (!product) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own product"
      });
    }

    const { name, price, category_id, description, stock } = req.body;

    await Product.update(productId, {
      name,
      price,
      category_id,
      description,
      stock
    });

    await pool.query(
      `INSERT INTO audit_logs(user_id, activity) VALUES(?, ?)`,
      [req.user.id, `Updated product ${productId}`]
    );

    res.json({
      success: true,
      message: "Product updated"
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================
// DELETE PRODUCT (OWN PRODUCT ONLY)
// ===============================
exports.deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    // CHECK OWNERSHIP FIRST
    const product = await Product.getBySeller(productId, req.user.id);

    if (!product) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own product"
      });
    }

    await Product.delete(productId);

    await pool.query(
      `INSERT INTO audit_logs(user_id, activity) VALUES(?, ?)`,
      [req.user.id, `Deleted product ${productId}`]
    );

    res.json({
      success: true,
      message: "Product deleted"
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ===============================
// SEARCH
// ===============================
exports.searchProduct = async (req, res) => {
  try {
    const q = req.query.q;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: "Search query required"
      });
    }

    const data = await Product.search(q);

    res.json({
      success: true,
      total: data.length,
      data
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};