CREATE TABLE users (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100),
 email VARCHAR(100) UNIQUE,
 password VARCHAR(255),
 role ENUM('buyer','seller','admin') DEFAULT 'buyer'
);

CREATE TABLE categories (
 id INT AUTO_INCREMENT PRIMARY KEY,
 name VARCHAR(100) NOT NULL
);

CREATE TABLE products (
 id INT AUTO_INCREMENT PRIMARY KEY,
 seller_id INT,
 category_id INT,
 name VARCHAR(100),
 description TEXT,
 price DECIMAL(10,2),
 stock INT DEFAULT 0,
 FOREIGN KEY (seller_id) REFERENCES users(id),
 FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE cart (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 product_id INT,
 quantity INT DEFAULT 1,
 FOREIGN KEY (user_id) REFERENCES users(id),
 FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE orders (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id INT,
 product_id INT,
 quantity INT,
 total_price DECIMAL(10,2),
 fee_amount DECIMAL(10,2) DEFAULT 0,
 seller_income DECIMAL(10,2) DEFAULT 0,
 status ENUM('pending','paid','shipped','completed','disputed','cancelled') DEFAULT 'pending',
 escrow_status ENUM('held','released','refunded') DEFAULT 'held',
 payment_status ENUM('pending','paid','failed') DEFAULT 'pending',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id),
 FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE disputes (
 id INT AUTO_INCREMENT PRIMARY KEY,
 order_id INT,
 user_id INT,
 reason TEXT,
 status ENUM('open','resolved') DEFAULT 'open',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (order_id) REFERENCES orders(id),
 FOREIGN KEY (user_id) REFERENCES users(id)
);
