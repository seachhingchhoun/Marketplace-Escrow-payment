const OrderModel = require('../models/orderModel');
const ProductModel = require('../models/productModel');
const { pool } = require('../config/database');

// CREATE ORDER
const createOrder = async (req, res) => {
  try {

    const {
      product_id,
      quantity,
      shipping_address
    } = req.body;

    if (!product_id || !quantity || !shipping_address) {
      return res.status(400).json({
        success: false,
        message: "Product, quantity and shipping address are required."
      });
    }

    if (quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be greater than 0."
      });
    }

    const product = await ProductModel.getById(product_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: "Insufficient stock."
      });
    }

    const total_price = product.price * quantity;

    const id = await OrderModel.create({
      user_id: req.user.id,
      product_id,
      quantity,
      total_price,
      shipping_address
    });
    await ProductModel.reduceStock(
      product_id,
      quantity
    );

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Created order ID ${id}`
      ]
    );

    res.status(201).json({
      success: true,
      message: "Order created successfully.",
      id
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// GET ALL ORDERS (ADMIN)
const getAllOrders = async (req, res) => {
  try {

    const data = await OrderModel.getAll();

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

// GET MY ORDERS
const getMyOrders = async (req, res) => {
  try {

    const data = await OrderModel.getByUser(req.user);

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

// PAYMENT
const payOrder = async (req, res) => {
  try {

    await OrderModel.updatePayment(req.params.id);

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Paid order ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Payment successful. Escrow is now holding the funds."
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// SHIP ORDER
const shipOrder = async (req, res) => {
  try {

    await OrderModel.ship(req.params.id);

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Shipped order ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Order shipped successfully."
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// CONFIRM ORDER
const confirmOrder = async (req, res) => {
  try {

    await OrderModel.confirm(req.params.id);

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Confirmed order ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Order completed. Escrow released."
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// DISPUTE
const disputeOrder = async (req, res) => {
  try {

    const { reason } = req.body;

    if (!reason || reason.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Dispute reason is required."
      });
    }

    await OrderModel.dispute(
      req.params.id,
      req.user.id,
      reason
    );

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs(user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Submitted dispute for order ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Dispute submitted successfully."
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

// DASHBOARD
const dashboard = async (req, res) => {
  try {

    const data = await OrderModel.dashboard();

    res.status(200).json({
      success: true,
      data
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getMyOrders,
  payOrder,
  shipOrder,
  confirmOrder,
  disputeOrder,
  dashboard
};