import { Link } from "react-router-dom";

function Navbar() {
  return (
    <div
      style={{
        padding: "15px",
        background: "#1976d2",
        display: "flex",
        gap: "20px",
      }}
    >
      <Link
        to="/"
        style={{ color: "white", textDecoration: "none" }}
      >
        Add Product
      </Link>

      <Link
        to="/products"
        style={{ color: "white", textDecoration: "none" }}
      >
        View Products
      </Link>
    </div>
  );
}

export default Navbar;