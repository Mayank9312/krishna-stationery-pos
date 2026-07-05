const express = require("express");
const router = express.Router();

const db = require("../database/db");

const multer = require("multer");
const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");

// ===============================
// Excel Upload Configuration
// ===============================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ✅ Add Product
router.post("/add", (req, res) => {
  const {
    product_code, product_name, category, hsn_code,
    gst_rate, unit, purchase_price, mrp, selling_price, quantity,
  } = req.body;

  db.run(
    `
    INSERT INTO products
    (product_code, product_name, category, hsn_code, gst_rate, unit, purchase_price, mrp, selling_price, quantity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [product_code, product_name, category, hsn_code, gst_rate, unit, purchase_price, mrp, selling_price, quantity],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product Added Successfully" });
    }
  );
});

// ✅ Get All Products
router.get("/", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// ✅ Get Single Product
router.get("/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json(err);
    res.json(row);
  });
});

// ✅ Add Stock
router.put("/stock/:id", (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;

  db.run(`UPDATE products SET quantity = quantity + ? WHERE id = ?`, [quantity, id], function (err) {
    if (err) return res.status(500).json(err);

    db.run(
      `INSERT INTO stock_history (product_id, added_quantity) VALUES (?, ?)`,
      [id, quantity],
      (insertErr) => {
        if (insertErr) return res.status(500).json(insertErr);
        res.json({ message: "Stock Added Successfully" });
      }
    );
  });
});

// ✅ Update Product
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const {
    product_code, product_name, category, hsn_code,
    gst_rate, unit, purchase_price, mrp, selling_price, quantity,
  } = req.body;

  db.run(
    `
    UPDATE products
    SET product_code = ?, product_name = ?, category = ?, hsn_code = ?, gst_rate = ?, unit = ?, purchase_price = ?, mrp = ?, selling_price = ?, quantity = ?
    WHERE id = ?
    `,
    [product_code, product_name, category, hsn_code, gst_rate, unit, purchase_price, mrp, selling_price, quantity, id],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ message: "Product Updated Successfully" });
    }
  );
});

// ✅ Delete Product
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM products WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json(err);
    res.json({ message: "Product Deleted Successfully" });
  });
});

// ===============================
// Import Products From Supplier Excel
// ===============================
router.post("/import-excel", upload.single("file"), (req, res) => {
  try {
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    data.forEach((item) => {
      const product_name = item["Description of Goods"] || item["Product Name"] || "";
      const mrp = Number(item["MRP"] || 0);

      const product_code = item["Item Code"] || item["Product Code"] || `${product_name}-${mrp}`;
      const hsn_code = item["HSN/SAC"] || item["HSN"] || "";
      const gst_rate = Number(item["GST %"] || item["GST Rate"] || item["GST"] || 0);
      const quantity = Number(item["Quantity"] || item["Qty"] || item["QTY"] || 0);
      const unit = item["Unit"] || "";
      const purchase_price = Number(item["Rate"] || 0);
      const selling_price = mrp;

      // ✅ Changed fallback category from "Stationery" to "Miscellaneous"
      const category = item["Category"] || "Miscellaneous";

      db.get(
        "SELECT * FROM products WHERE product_code = ?",
        [product_code],
        (err, existing) => {
          if (err) {
            console.log(err);
            return;
          }

          if (existing) {
            db.run(`UPDATE products SET quantity = quantity + ? WHERE id = ?`, [quantity, existing.id]);
          } else {
            db.run(
              `
              INSERT INTO products
              (product_code, product_name, category, hsn_code, gst_rate, unit, purchase_price, mrp, selling_price, quantity)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `,
              [product_code, product_name, category, hsn_code, gst_rate, unit, purchase_price, mrp, selling_price, quantity]
            );
          }
        }
      );
    });

    fs.unlinkSync(req.file.path);
    res.json({ message: "Supplier Excel Imported Successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Import Failed" });
  }
});

module.exports = router;