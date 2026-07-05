const express = require("express");
const router = express.Router();

const db = require("../database/db");

router.get("/", (req, res) => {

  db.get(
    `
    SELECT
      COUNT(*) AS totalBills,
      IFNULL(SUM(total_amount),0) AS totalRevenue
    FROM sales
    `,
    (err, summary) => {

      if (err) {
        return res.status(500).json(err);
      }

      db.all(
        `
        SELECT
          products.product_name,
          SUM(sale_items.quantity) AS totalSold
        FROM sale_items
        JOIN products
        ON products.id = sale_items.product_id
        GROUP BY sale_items.product_id
        ORDER BY totalSold DESC
        LIMIT 5
        `,
        [],
        (err2, topProducts) => {

          if (err2) {
            return res.status(500).json(err2);
          }

          res.json({
            totalBills: summary.totalBills,
            totalRevenue: summary.totalRevenue,
            topProducts,
          });

        }
      );

    }
  );

});

router.get("/profit", (req, res) => {

  db.all(
    `
    SELECT
      products.product_name,
      sale_items.quantity,
      products.purchase_price,
      sale_items.price AS selling_price,

      (
        (sale_items.price - products.purchase_price)
        * sale_items.quantity
      ) AS profit

    FROM sale_items

    JOIN products
    ON products.id = sale_items.product_id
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

// Total Profit Summary
router.get("/summary", (req, res) => {

  db.get(
    `
    SELECT
      IFNULL(
        SUM(
          (sale_items.price - products.purchase_price)
          * sale_items.quantity
        ),
        0
      ) AS totalProfit

    FROM sale_items

    JOIN products
    ON products.id = sale_items.product_id
    `,
    [],
    (err, row) => {

      if (err) {
        return res.status(500).json(err);
      }

      res.json(row);

    }
  );

});

// Export Products
router.get("/export-products", (req, res) => {

  db.all(
    `
    SELECT
      id,
      product_name,
      category,
      purchase_price,
      selling_price,
      quantity
    FROM products
    ORDER BY id DESC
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

// Export Sales
router.get("/export-sales", (req, res) => {

  db.all(
    `
    SELECT
      id,
      customer_name,
      total_amount,
      discount,
      final_amount,
      sale_date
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

module.exports = router;