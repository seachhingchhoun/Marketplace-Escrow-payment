const { pool } = require('../config/database');

class Cart {

  // ADD TO CART
  static async add(user, product, quantity) {

    const [result] = await pool.query(
      `INSERT INTO cart
      (user_id, product_id, quantity)
      VALUES (?, ?, ?)`,
      [
        user,
        product,
        quantity
      ]
    );

    return result.insertId;
  }

  // GET USER CART
  static async get(user) {

    const [rows] = await pool.query(
      `
      SELECT
        c.id,
        c.quantity,
        p.id AS product_id,
        p.name,
        p.price,
        p.stock
      FROM cart c
      JOIN products p
      ON c.product_id = p.id
      WHERE c.user_id = ?
      `,
      [user]
    );

    return rows;
  }

  // DELETE CART ITEM
  static async remove(id) {

    const [result] = await pool.query(
      'DELETE FROM cart WHERE id=?',
      [id]
    );

    return result.affectedRows;
  }

}

module.exports = Cart;