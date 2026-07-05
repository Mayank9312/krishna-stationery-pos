const express = require("express");
const router = express.Router();

const db = require("../database/db");

router.get("/", (req, res) => {

  db.get(
    `
    SELECT COUNT(*) AS totalProducts
    FROM products
    `,
    (err, productResult) => {

      if (err) {
        return res.status(500).json(err);
      }

      db.get(
        `
        SELECT IFNULL(SUM(quantity),0) AS totalStock
        FROM products
        `,
        (err2, stockResult) => {

          if (err2) {
            return res.status(500).json(err2);
          }

          db.get(
            `
            SELECT
              COUNT(*) AS totalBills,
              IFNULL(SUM(total_amount),0) AS totalRevenue
            FROM sales
            `,
            (err3, salesResult) => {

              if (err3) {
                return res.status(500).json(err3);
              }

              db.all(
                `
                SELECT
                  id,
                  product_name,
                  quantity
                FROM products
                WHERE quantity <= 10
                ORDER BY quantity ASC
                `,
                [],
                (err4, rows) => {

                  if (err4) {
                    return res.status(500).json(err4);
                  }

                  res.json({
                    totalProducts:
                      productResult.totalProducts,

                    totalStock:
                      stockResult.totalStock,

                    totalBills:
                      salesResult.totalBills,

                    totalRevenue:
                      salesResult.totalRevenue,

                    // 👇 Frontend ke liye same key
                    lowStock: rows,
                  });

                }
              );

            }
          );

        }
      );

    }
  );

});

module.exports = router;