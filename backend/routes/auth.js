const express = require("express");
const router = express.Router();

const db = require("../database/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// JWT Secret
const SECRET_KEY = "krishna_stationery_secret_key";

// ==========================
// Register Admin
// ==========================
router.post("/register", async (req, res) => {

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username and Password Required",
    });
  }

  try {

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    db.run(
      `
      INSERT INTO admins
      (username, password)
      VALUES (?, ?)
      `,
      [username, hashedPassword],

      function (err) {

        if (err) {
          return res.status(500).json({
            message: "Username Already Exists",
          });
        }

        res.json({
          message: "Admin Registered Successfully",
        });

      }
    );

  } catch (error) {

    res.status(500).json(error);

  }

});

// ==========================
// Login
// ==========================
router.post("/login", (req, res) => {

  const { username, password } = req.body;

  db.get(
    `
    SELECT *
    FROM admins
    WHERE username = ?
    `,
    [username],

    async (err, user) => {

      if (err) {
        return res.status(500).json(err);
      }

      if (!user) {

        return res.status(401).json({
          message: "Invalid Username",
        });

      }

      const match =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!match) {

        return res.status(401).json({
          message: "Invalid Password",
        });

      }

      const token = jwt.sign(

        {
          id: user.id,
          username: user.username,
        },

        SECRET_KEY,

        {
          expiresIn: "24h",
        }

      );

      res.json({

        message: "Login Successful",

        token,

      });

    }

  );

});

module.exports = router;