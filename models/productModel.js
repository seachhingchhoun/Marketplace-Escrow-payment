const { pool } = require("../config/database");

class ProductModel {
  // GET ALL PRODUCTS + PAGINATION + FILTER
  static async getAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      `
      SELECT
      products.*,
      categories.name AS category,
      users.name AS seller
      FROM products
      JOIN categories
      ON products.category_id=categories.id
      JOIN users
      ON products.seller_id=users.id
      LIMIT ? OFFSET ?
      `,
      [Number(limit), Number(offset)],
    );

    return rows;
  }
  // FILTER
  static async filter(category){

  const [rows]=await pool.query(`
    SELECT
    products.*,
    categories.name AS category,
    users.name AS seller
    FROM products
    JOIN categories
    ON products.category_id=categories.id
    JOIN users
    ON products.seller_id=users.id
    WHERE products.category_id=?
    `,[category]);

  return rows;

  }

  // GET BY ID
  static async getById(id) {
    const [rows] = await pool.query(
      `
    SELECT
    products.*,
    categories.name AS category,
    users.name AS seller
    FROM products
    JOIN categories
    ON products.category_id=categories.id
    JOIN users
    ON products.seller_id=users.id
    WHERE products.id=?
    `,
      [id],
    );

    return rows[0];
  }

  // CREATE
  static async create({
    name,
    price,
    user_id,
    category_id,
    description,
    stock,
  }) {
    const [result] = await pool.query(
      `INSERT INTO products
      (
        name,
        price,
        seller_id,
        category_id,
        description,
        stock
      )
      VALUES (?,?,?,?,?,?)`,
      [name, price, user_id, category_id, description, stock],
    );

    return result.insertId;
  }

  // UPDATE
  static async update(id, { name, price, category_id, description, stock }) {
    const [result] = await pool.query(
      `UPDATE products
       SET
        name=?,
        price=?,
        category_id=?,
        description=?,
        stock=?
       WHERE id=?`,
      [name, price, category_id, description, stock, id],
    );

    return result.affectedRows;
  }

  // DELETE
  static async delete(id) {
    const [result] = await pool.query(
      `DELETE FROM products
       WHERE id=?`,
      [id],
    );

    return result.affectedRows;
  }

  // SEARCH
  static async search(q){

  const [rows]=await pool.query(`
    SELECT
    products.*,
    categories.name AS category,
    users.name AS seller
    FROM products
    JOIN categories
    ON products.category_id=categories.id
    JOIN users
    ON products.seller_id=users.id
    WHERE
    products.name LIKE ?
    OR products.description LIKE ?
    `,[
    `%${q}%`,
    `%${q}%`
    ]);

    return rows;

  }

  // reduce stok
  static async reduceStock(id, quantity) {
    const [result] = await pool.query(
      `
    UPDATE products
    SET stock = stock - ?
    WHERE id = ?
    `,
      [quantity, id],
    );

    return result.affectedRows;
  }

  //seller ownership
  static async getBySeller(productId, sellerId) {
    const [rows] = await pool.query(
      `
    SELECT *
    FROM products
    WHERE id=?
    AND seller_id=?
    `,
      [productId, sellerId],
    );

    return rows[0];
  }
}

module.exports = ProductModel;
