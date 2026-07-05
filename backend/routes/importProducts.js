const express = require("express");
const router = express.Router();

const multer = require("multer");
const XLSX = require("xlsx");
const db = require("../database/db");

// Upload folder config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
});

// ====================================
// Import Products From Excel
// ====================================

router.post(
  "/",
  upload.single("file"),

  (req, res) => {
    try {
      const workbook = XLSX.readFile(req.file.path);

      const sheet =
        workbook.Sheets[
          workbook.SheetNames[0]
        ];

      const data =
        XLSX.utils.sheet_to_json(sheet);

      if (data.length === 0) {
        return res.json({
          message: "Excel is empty",
        });
      }

      data.forEach((item) => {
        db.run(
          `
          INSERT INTO products
          (
            product_name,
            category,
            purchase_price,
            selling_price,
            quantity
          )

          VALUES (?, ?, ?, ?, ?)
          `,
          [
            item.product_name,
            item.category,
            item.purchase_price,
            item.selling_price,
            item.quantity,
          ]
        );
      });

      res.json({
        message: "Products Imported Successfully",
      });

    } catch (err) {

      console.log(err);

      res.status(500).json(err);

    }
  }
);

module.exports = router;