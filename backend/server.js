const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Database connect
require("./database/db");

// Middleware
const verifyToken = require("./middleware/authMiddleware");

// Routes
const productRoutes = require("./routes/products");
const billingRoutes = require("./routes/billing");
const dashboardRoutes = require("./routes/dashboard");
const reportsRoutes = require("./routes/reports");
const customerRoutes = require("./routes/customers");
const authRoutes = require("./routes/auth");
const importProductsRoutes = require("./routes/importProducts");
const shopUseRoutes = require("./routes/shopUse"); // ✅ NEW: Shop Use route import kiya
const khataRoutes = require("./routes/khata"); // ✅ NEW: Khata route import

// Middlewares
app.use(cors());
app.use(express.json());

// Public Route (NO AUTH)
app.use("/api/auth", authRoutes);

// Protected Routes (AUTH REQUIRED)
app.use("/api/products", verifyToken, productRoutes);
app.use("/api/billing", verifyToken, billingRoutes);
app.use("/api/dashboard", verifyToken, dashboardRoutes);
app.use("/api/reports", verifyToken, reportsRoutes);
app.use("/api/customers", verifyToken, customerRoutes);
app.use("/api/import-products", verifyToken, importProductsRoutes);
app.use("/api/shop-use", verifyToken, shopUseRoutes); // ✅ NEW: Shop Use endpoint register kiya
app.use("/api/khata", verifyToken, khataRoutes); // ✅ NEW: Khata endpoint register kiya

// Test Route (Public)
app.get("/", (req, res) => {
  res.send("Krishna Stationery API Running 🚀");
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});