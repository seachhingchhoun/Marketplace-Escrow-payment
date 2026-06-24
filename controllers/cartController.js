const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const { pool } = require('../config/database');

// ADD TO CART
exports.addCart = async (req, res) => {
  try {

    const { product_id, quantity } = req.body;

    if (!product_id) {
      return res.status(400).json({
        success: false,
        message: "Product is required."
      });
    }

    const qty = quantity || 1;

    if (qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than 0."
      });
    }

    const product = await Product.getById(product_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    if (product.stock < qty) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock."
      });
    }

    await Cart.add(
      req.user.id,
      product_id,
      qty
    );

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Added product ID ${product_id} (Qty: ${qty}) to cart`
      ]
    );

    res.status(201).json({
      success: true,
      message: "Product added to cart."
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// GET MY CART
exports.getCart = async (req, res) => {
  try {

    const data = await Cart.get(req.user.id);

    res.status(200).json({
      success: true,
      total: data.length,
      data
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// DELETE CART ITEM
exports.deleteCart = async (req, res) => {
  try {

    const deleted = await Cart.remove(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found."
      });
    }

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Removed cart item ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Cart item removed successfully."
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};