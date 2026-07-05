const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./database/shop.db");

db.serialize(() => {

  // 1. Products Table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_code TEXT,
      product_name TEXT,
      category TEXT,
      hsn_code TEXT,
      gst_rate REAL,
      unit TEXT,
      purchase_price REAL,
      mrp REAL,
      selling_price REAL,
      quantity INTEGER
    )
  `);

  // 2. Stock History
  db.run(`
    CREATE TABLE IF NOT EXISTS stock_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER,
      added_quantity INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 3. Sales Table
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT,
      total_amount REAL,
      discount REAL DEFAULT 0,
      final_amount REAL DEFAULT 0,
      sale_date DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 4. Sale Items
  db.run(`
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER,
      product_id INTEGER,
      quantity INTEGER,
      price REAL
    )
  `);

  // 5. Customers Table
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // ✅ SAFE CHECK: Agar 'balance_amount' column pehle se nahi hai, toh automatically table me jodd dega!
  db.all("PRAGMA table_info(customers)", (err, columns) => {
    if (err) console.log(err);
    else {
      const hasBalanceColumn = columns.some(col => col.name === "balance_amount");
      if (!hasBalanceColumn) {
        db.run(`ALTER TABLE customers ADD COLUMN balance_amount REAL DEFAULT 0`);
        console.log("➕ Added missing 'balance_amount' column to customers table.");
      }
    }
  });

  // 6. Admins Table
  db.run(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
    )
  `);

  // 7. Khata Transactions Table (Hisab-Kitab Ledger)
  db.run(`
    CREATE TABLE IF NOT EXISTS khata_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      type TEXT NOT NULL, 
      amount REAL NOT NULL,
      notes TEXT,
      transaction_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(customer_id) REFERENCES customers(id)
    )
  `);

});

module.exports = db;