import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ✅ 1. Added all the new fields here so form doesn't miss anything
  const [formData, setFormData] = useState({
    product_code: "",
    product_name: "",
    category: "",
    hsn_code: "",
    gst_rate: "",
    unit: "",
    purchase_price: "",
    mrp: "",
    selling_price: "",
    quantity: "",
  });

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    try {
      // ✅ 2. Added Authorization header with token to avoid 401 error
      const res = await axios.get(
        `http://localhost:5000/api/products/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      // Null check taaki empty database fields react me warning na de
      const data = res.data;
      setFormData({
        product_code: data.product_code || "",
        product_name: data.product_name || "",
        category: data.category || "",
        hsn_code: data.hsn_code || "",
        gst_rate: data.gst_rate || "",
        unit: data.unit || "",
        purchase_price: data.purchase_price || "",
        mrp: data.mrp || "",
        selling_price: data.selling_price || "",
        quantity: data.quantity || "",
      });
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 401) {
        alert("Session expired or Unauthorized. Please login again.");
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // ✅ 3. Added Authorization header here too for successful update
      await axios.put(
        `http://localhost:5000/api/products/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      alert("Product Updated Successfully");

      // Yeh tumhare code ke according navigate kar dega
      navigate("/products");
    } catch (err) {
      console.error(err);
      alert("Update Failed");
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h1 className="text-3xl font-bold mb-6">Edit Product</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* ✅ Added all inputs matching your AddProduct format */}
        <input
          type="text"
          name="product_code"
          value={formData.product_code}
          onChange={handleChange}
          placeholder="Product Code"
          className="w-full border p-2 rounded"
        />

        <input
          type="text"
          name="product_name"
          value={formData.product_name}
          onChange={handleChange}
          placeholder="Product Name"
          className="w-full border p-2 rounded"
        />

        {/* ✅ Dynamic Category Dropdown */}
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full border p-2 rounded bg-white"
        >
          <option value="" disabled>Select Category</option>
          <option value="Stationery">📚 Stationery</option>
          <option value="Gifts">🎁 Gifts</option>
          <option value="Cosmetics">💄 Cosmetics</option>
          <option value="Hair Accessories">🪮 Hair Accessories</option>
          <option value="Household">🧹 Household</option>
          <option value="Toys">🧸 Toys</option>
          <option value="Snacks">🍫 Snacks</option>
          <option value="Personal Care">🧴 Personal Care</option>
          <option value="Miscellaneous">📦 Miscellaneous</option>
        </select>

        <input
          type="text"
          name="hsn_code"
          value={formData.hsn_code}
          onChange={handleChange}
          placeholder="HSN Code"
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          name="gst_rate"
          value={formData.gst_rate}
          onChange={handleChange}
          placeholder="GST Rate (%)"
          className="w-full border p-2 rounded"
        />

        <input
          type="text"
          name="unit"
          value={formData.unit}
          onChange={handleChange}
          placeholder="Unit (PCS, BOX)"
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          name="purchase_price"
          value={formData.purchase_price}
          onChange={handleChange}
          placeholder="Purchase Price"
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          name="mrp"
          value={formData.mrp}
          onChange={handleChange}
          placeholder="MRP"
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          name="selling_price"
          value={formData.selling_price}
          onChange={handleChange}
          placeholder="Selling Price"
          className="w-full border p-2 rounded"
        />

        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          placeholder="Quantity"
          className="w-full border p-2 rounded"
        />

        <button
          type="submit"
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded"
        >
          Update Product
        </button>

      </form>
    </div>
  );
}

export default EditProduct;