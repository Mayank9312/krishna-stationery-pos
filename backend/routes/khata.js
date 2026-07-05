const express = require("express");
const router = express.Router();
const db = require("../database/db");

// 1. 👥 Saare Khata Customers ki list layein
router.get("/customers", (req, res) => {
  const query = `SELECT * FROM customers ORDER BY id DESC`;
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// 2. ➕ Naya Khata / Customer Add Karein
router.post("/add-customer", (req, res) => {
  const { customer_name, phone } = req.body;
  if (!customer_name) {
    return res.status(400).json({ error: "Customer name is required" });
  }

  const query = `INSERT INTO customers (customer_name, phone, balance_amount) VALUES (?, ?, 0)`;
  db.run(query, [customer_name, phone || ""], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Customer added successfully", customerId: this.lastID });
  });
});

// 3. 📝 Udhaar (Debit) ya Jama (Credit) Entry Add Karein
router.post("/add-transaction", (req, res) => {
  const { customer_id, type, amount, notes, product_name } = req.body; 
  
  if (!customer_id || !amount || !type) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Merge product name and notes safely
  let finalNotes = notes || "";
  if (product_name) {
    finalNotes = notes ? `${product_name} - ${notes}` : product_name;
  }

  const transQuery = `INSERT INTO khata_transactions (customer_id, type, amount, notes, transaction_date) VALUES (?, ?, ?, ?, datetime('now', 'localtime'))`;
  
  db.run(transQuery, [customer_id, type, amount, finalNotes], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const balanceChange = type === "dubit" ? Number(amount) : -Number(amount);
    
    const updateBalanceQuery = `UPDATE customers SET balance_amount = balance_amount + ? WHERE id = ?`;
    db.run(updateBalanceQuery, [balanceChange, customer_id], (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Transaction saved and balance updated" });
    });
  });
});

// 4. 📖 Kisi ek Customer ka poora Hisab (Ledger) aur Transactions layein
router.get("/ledger/:id", (req, res) => {
  const customerId = req.params.id;
  
  const customerQuery = `SELECT * FROM customers WHERE id = ?`;
  const transQuery = `SELECT * FROM khata_transactions WHERE customer_id = ? ORDER BY id DESC`;

  db.get(customerQuery, [customerId], (err, customer) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    db.all(transQuery, [customerId], (err, transactions) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ customer, transactions });
    });
  });
});

module.exports = router;