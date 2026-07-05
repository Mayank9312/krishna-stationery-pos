import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";

import AddProduct from "./pages/AddProduct";
import ViewProducts from "./pages/ViewProducts";
import EditProduct from "./pages/EditProduct";
import StockIn from "./pages/StockIn";
import Billing from "./pages/Billing";
import SalesHistory from "./pages/SalesHistory";
import Dashboard from "./pages/Dashboard";
import Receipt from "./pages/Receipt";
import Reports from "./pages/Reports";
import AddCustomer from "./pages/AddCustomer";
import Customers from "./pages/Customers";
import ShopUse from "./pages/ShopUse";
import BarcodeMaker from "./pages/BarcodeMaker";
import CustomerLedger from "./pages/CustomerLedger"; // ✅ Add this import line

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}

       <Route path="/" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-product"
          element={
            <ProtectedRoute>
              <Layout>
                <AddProduct />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Layout>
                <ViewProducts />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/edit/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <EditProduct />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/stock-in"
          element={
            <ProtectedRoute>
              <Layout>
                <StockIn />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/billing"
          element={
            <ProtectedRoute>
              <Layout>
                <Billing />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/sales-history"
          element={
            <ProtectedRoute>
              <Layout>
                <SalesHistory />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/receipt/:id"
          element={
            <ProtectedRoute>
              <Receipt />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Layout>
                <Reports />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/add-customer"
          element={
            <ProtectedRoute>
              <Layout>
                <AddCustomer />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <Layout>
                <Customers />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
  path="/shop-use"
  element={
    <ProtectedRoute>
      <Layout>
        <ShopUse />
      </Layout>
    </ProtectedRoute>
  }
/>

<Route
  path="/barcode"
  element={
    <ProtectedRoute>
      <Layout>
        <BarcodeMaker />
      </Layout>
    </ProtectedRoute>
  }
/>

<Route
  path="/customer-ledger/:id"
  element={
    <ProtectedRoute>
      <Layout>
        <CustomerLedger />
      </Layout>
    </ProtectedRoute>
  }
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;