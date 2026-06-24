const { pool } = require('../config/database');

class CategoryModel {

  // CREATE
  static async create(name) {

    const [result] = await pool.query(
      'INSERT INTO categories(name) VALUES(?)',
      [name]
    );

    return result.insertId;
  }

  // GET ALL
  static async getAll() {

    const [rows] = await pool.query(
      'SELECT * FROM categories ORDER BY id ASC'
    );

    return rows;
  }

  // UPDATE
  static async update(id, name) {

    const [result] = await pool.query(
      'UPDATE categories SET name=? WHERE id=?',
      [name, id]
    );

    return result.affectedRows;
  }

  // DELETE
  static async delete(id) {

    const [result] = await pool.query(
      'DELETE FROM categories WHERE id=?',
      [id]
    );

    return result.affectedRows;
  }

}

module.exports = CategoryModel;