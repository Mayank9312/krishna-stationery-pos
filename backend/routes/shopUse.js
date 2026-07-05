const express = require("express");
const router = express.Router();
const db = require("../database/db");

// 1. Table banate hain shop use history ke liye (Agar pehle se nahi hai)
db.run(`CREATE TABLE IF NOT EXISTS shop_use (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER,
  product_name TEXT,
  quantity INTEGER,
  remark TEXT,
  use_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// 2. Shop Use ke liye stock deduct karna aur history save karna
router.post("/", (req, res) => {
  const { product_id, product_name, quantity, remark } = req.body;

  if (!product_id || !quantity) {
    return res.status(400).json({ message: "Product and Quantity are required" });
  }

  // Pehle check karo ki enough stock hai ya nahi
  db.get("SELECT quantity FROM products WHERE id = ?", [product_id], (err, row) => {
    if (err) return res.status(500).json({ message: "Database Error" });
    if (!row) return res.status(404).json({ message: "Product not found" });
    if (row.quantity < quantity) return res.status(400).json({ message: "Not enough stock available!" });

    // Stock Minus karo
    db.run("UPDATE products SET quantity = quantity - ? WHERE id = ?", [quantity, product_id], function (err) {
      if (err) return res.status(500).json({ message: "Error updating stock" });

      // History mein entry save karo
      db.run("INSERT INTO shop_use (product_id, product_name, quantity, remark) VALUES (?, ?, ?, ?)", 
        [product_id, product_name, quantity, remark || "Shop Use"], function (err) {
        if (err) return res.status(500).json({ message: "Error saving history" });
        res.json({ message: "Stock deducted for Shop Use successfully!" });
      });
    });
  });
});

// 3. Shop Use ki History mangwana
router.get("/history", (req, res) => {
  db.all("SELECT * FROM shop_use ORDER BY id DESC LIMIT 50", [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database Error" });
    res.json(rows);
  });
});

module.exports = router;