const express = require("express");
const router = express.Router();

const db = require("../database/db");

router.get("/products", (req, res) => {
  db.all(
    "SELECT * FROM products ORDER BY product_name",
    [],
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
});

router.post("/generate", (req, res) => {
  const {
    customer_name,
    cart,
    discount = 0
  } = req.body;

  if (!customer_name || !cart || cart.length === 0) {
    return res.status(400).json({
      message: "Invalid Data",
    });
  }

  const total_amount = cart.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const discount_amount =
    (total_amount * Number(discount)) / 100;

  const final_amount =
    total_amount - discount_amount;

  db.run(
    `
    INSERT INTO sales
    (
      customer_name,
      total_amount,
      discount,
      final_amount
    )
    VALUES (?, ?, ?, ?)
    `,
    [
      customer_name,
      total_amount,
      discount,
      final_amount,
    ],
    function (err) {
      if (err) {
        return res.status(500).json(err);
      }

      const saleId = this.lastID;

      cart.forEach((item) => {
        db.run(
          `
          INSERT INTO sale_items
          (
            sale_id,
            product_id,
            quantity,
            price
          )
          VALUES (?, ?, ?, ?)
          `,
          [
            saleId,
            item.id,
            item.buyQuantity,
            item.selling_price,
          ]
        );

        db.run(
          `
          UPDATE products
          SET quantity = quantity - ?
          WHERE id = ?
          `,
          [
            item.buyQuantity,
            item.id,
          ]
        );
      });

      res.json({
        message: "Bill Generated Successfully",
      });
    }
  );
});

router.get("/sales", (req, res) => {
  db.all(
    `
    SELECT *
    FROM sales
    ORDER BY sale_date DESC
    `,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.json(rows);
    }
  );
});

router.get("/sale/:id", (req, res) => {
  const { id } = req.params;

  db.get(
    `
    SELECT *
    FROM sales
    WHERE id = ?
    `,
    [id],
    (err, sale) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (!sale) {
        return res.status(404).json({
          message: "Sale Not Found"
        });
      }

      // ✅ YAHAN CHANGE KIYA HAI: products.mrp add kar diya hai
      db.all(
        `
        SELECT
          sale_items.*,
          products.product_name,
          products.mrp
        FROM sale_items
        JOIN products
        ON products.id = sale_items.product_id
        WHERE sale_items.sale_id = ?
        `,
        [id],
        (err2, items) => {
          if (err2) {
            return res.status(500).json(err2);
          }

          res.json({
            sale,
            items
          });
        }
      );
    }
  );
});

module.exports = router;