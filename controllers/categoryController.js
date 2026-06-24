const Category = require("../models/categoryModel");
const { pool } = require("../config/database");

// CREATE CATEGORY
exports.createCategory = async (req, res) => {
  try {

    const { name } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Category name is required."
      });
    }

    const id = await Category.create(name);

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs (user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Created category "${name}"`
      ]
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully.",
      id
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

// GET ALL CATEGORY
exports.getCategories = async (req, res) => {
  try {

    const categories = await Category.getAll();

    res.status(200).json({
      success: true,
      total: categories.length,
      data: categories
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

// UPDATE CATEGORY
exports.updateCategory = async (req, res) => {
  try {

    const { name } = req.body;

    if (!name || name.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Category name is required."
      });
    }

    const updated = await Category.update(req.params.id, name);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Category not found."
      });
    }

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs (user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Updated category ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully."
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

// DELETE CATEGORY
exports.deleteCategory = async (req, res) => {
  try {

    const deleted = await Category.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Category not found."
      });
    }

    // AUDIT LOG
    await pool.query(
      `INSERT INTO audit_logs (user_id, activity)
       VALUES (?, ?)`,
      [
        req.user.id,
        `Deleted category ID ${req.params.id}`
      ]
    );

    res.status(200).json({
      success: true,
      message: "Category deleted successfully."
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};