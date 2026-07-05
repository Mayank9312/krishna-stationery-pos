const express = require("express");
const router = express.Router();

const db = require("../database/db");

//
// Add Customer
//
router.post("/add", (req, res) => {

  const {
    customer_name,
    phone,
    email,
    address,
  } = req.body;

  db.run(
    `
    INSERT INTO customers
    (
      customer_name,
      phone,
      email,
      address
    )
    VALUES (?, ?, ?, ?)
    `,
    [
      customer_name,
      phone,
      email,
      address,
    ],
    function (err) {

      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Customer Added Successfully",
      });

    }
  );

});

//
// Get All Customers
//
router.get("/", (req, res) => {

  db.all(
    `
    SELECT *
    FROM customers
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

module.exports = router;