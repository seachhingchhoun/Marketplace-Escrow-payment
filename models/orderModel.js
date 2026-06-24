const { pool } = require('../config/database');

class OrderModel {

  // CREATE ORDER
  static async create({
    user_id,
    product_id,
    quantity,
    total_price,
    shipping_address
  }) {

    const fee = total_price * 0.05;
    const income = total_price - fee;

    const [result] = await pool.query(
      `
      INSERT INTO orders
      (
        user_id,
        product_id,
        quantity,
        total_price,
        fee_amount,
        seller_income,
        shipping_address
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        user_id,
        product_id,
        quantity,
        total_price,
        fee,
        income,
        shipping_address
      ]
    );

    return result.insertId;
  }

  // ADMIN - GET ALL ORDERS
  static async getAll() {

    const [rows] = await pool.query(`
      SELECT
        orders.*,
        buyer.name AS buyer,
        products.name AS product,
        seller.name AS seller
      FROM orders
      JOIN users buyer
        ON orders.user_id = buyer.id
      JOIN products
        ON orders.product_id = products.id
      JOIN users seller
        ON products.seller_id = seller.id
      ORDER BY orders.created_at DESC
    `);

    return rows;
  }

  // BUYER / SELLER ORDER HISTORY
  static async getByUser(user) {

    // BUYER
    if (user.role === 'buyer') {

      const [rows] = await pool.query(`
        SELECT
          orders.*,
          products.name AS product,
          seller.name AS seller
        FROM orders
        JOIN products
          ON orders.product_id = products.id
        JOIN users seller
          ON products.seller_id = seller.id
        WHERE orders.user_id = ?
        ORDER BY orders.created_at DESC
      `, [user.id]);

      return rows;
    }

    // SELLER
    if (user.role === 'seller') {

      const [rows] = await pool.query(`
        SELECT
          orders.*,
          buyer.name AS buyer,
          products.name AS product
        FROM orders
        JOIN products
          ON orders.product_id = products.id
        JOIN users buyer
          ON orders.user_id = buyer.id
        WHERE products.seller_id = ?
        ORDER BY orders.created_at DESC
      `, [user.id]);

      return rows;
    }

    return [];
  }

  // PAYMENT
  static async updatePayment(id) {

    await pool.query(
      `
      UPDATE orders
      SET
        payment_status='paid',
        status='paid'
      WHERE id=?
      `,
      [id]
    );

  }

  // SHIP ORDER
  static async ship(id) {

    await pool.query(
      `
      UPDATE orders
      SET status='shipped'
      WHERE id=?
      `,
      [id]
    );

  }

  // CONFIRM ORDER
  static async confirm(id) {

    await pool.query(
      `
      UPDATE orders
      SET
        status='completed',
        escrow_status='released'
      WHERE id=?
      `,
      [id]
    );

  }

  // DISPUTE
  static async dispute(order, user, reason) {

    await pool.query(
      `
      INSERT INTO disputes
      (
        order_id,
        user_id,
        reason
      )
      VALUES (?, ?, ?)
      `,
      [
        order,
        user,
        reason
      ]
    );

    await pool.query(
      `
      UPDATE orders
      SET status='disputed'
      WHERE id=?
      `,
      [order]
    );

  }

  // ADMIN DASHBOARD
  static async dashboard() {

    const [[order]] = await pool.query(`
      SELECT
        COUNT(*) AS total_orders,
        SUM(total_price) AS total_sales,
        SUM(seller_income) AS seller_income,
        SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed_orders,
        SUM(CASE WHEN status='paid' THEN 1 ELSE 0 END) AS paid_orders,
        SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) AS pending_orders,
        SUM(CASE WHEN status='shipped' THEN 1 ELSE 0 END) AS shipped_orders,
        SUM(CASE WHEN status='disputed' THEN 1 ELSE 0 END) AS disputed_orders
      FROM orders
    `);

    const [[product]] = await pool.query(`
      SELECT COUNT(*) AS total_products
      FROM products
    `);

    const [[category]] = await pool.query(`
      SELECT COUNT(*) AS total_categories
      FROM categories
    `);

    const [[buyer]] = await pool.query(`
      SELECT COUNT(*) AS buyers
      FROM users
      WHERE role='buyer'
    `);

    const [[seller]] = await pool.query(`
      SELECT COUNT(*) AS sellers
      FROM users
      WHERE role='seller'
    `);

    return {
      ...order,
      ...product,
      ...category,
      ...buyer,
      ...seller
    };

  }

}

module.exports = OrderModel;